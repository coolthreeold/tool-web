import { type SseStartPayload, type SseSourcesPayload, type SseDeltaPayload, type SseDonePayload, type SseErrorPayload } from "./ai-protocal.ts";

export interface SSEHandlers {
  onOpen?(): void;
  onStart?(payload: SseStartPayload): void;
  onSources?(payload: SseSourcesPayload): void;
  onDelta?(payload: SseDeltaPayload): void;
  onDone?(payload: SseDonePayload): void;
  onErrorFrame?(payload: SseErrorPayload): void;
  onTransportError?(err: Error, retryable: boolean): void;
}

const INITIAL_DELAY = 1_000;
const MAX_DELAY = 30_000;
const MAX_RETRIES = 3;
const WATCHDOG_MS = 35_000;
const ACTIVITY_CHECK_MS = 5_000;

export class SSEService<T> {
  private controller: AbortController | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private activityTimer: ReturnType<typeof setInterval> | null = null;
  private retryCount = 0;
  private started = false;
  private lastActivity = 0;
  private closing = false;
  private url: string = "";
  /** 本次连接实际使用的路径：一次流只能打一个接口，重连必须打回同一个 */
  private activeUrl: string = "";
  private token: string = "";

  constructor(url: string, token: string) {
    this.url = url;
    this.activeUrl = url;
    this.token = token;
  }

  /** 登录态可能晚于实例创建（刷新页面时 token 从 localStorage 恢复），所以留个入口 */
  setToken(token: string) {
    this.token = token;
  }

  /**
   * @param url 可选，按请求覆盖路径。新增一轮对话走 /ai/stream，重新生成走 /ai/regenerate；
   *            两个接口的 SSE 帧完全一样，没必要维护两个 SSEService。
   */
  connect(body: T, handlers: SSEHandlers, url?: string) {
    this.abort();
    this.activeUrl = url ?? this.url;
    this.closing = false;
    this.started = false;
    this.retryCount = 0;
    void this.run(body, handlers);
  }

  abort() {
    this.closing = true;
    this.controller?.abort();
    this.controller = null;
    this.stopWatchdog();
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
  }

  get isStreaming() {
    return this.controller !== null && !this.closing;
  }

  private async run(body: T, handlers: SSEHandlers) {
    this.controller = new AbortController();
    const { signal } = this.controller;

    try {
      const headers: Record<string, string> = {
        "Content-type": "application/json",
        Accept: "text/event-stream",
        Authorization: this.token
      };

      const response = await fetch(`${import.meta.env.VITE_BASE_URL}/api${this.activeUrl}`, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal
      });

      if (!response.ok) {
        const retryable = response.status === 429 || response.status >= 500;
        throw Object.assign(new Error(`HTTP ${response.status}`), { retryable });
      }

      if (!response.body) {
        throw Object.assign(new Error("响应体为空"), { retryable: false });
      }

      handlers.onOpen?.();
      this.startWatchdog(handlers);
      await this.readStream(response.body, handlers);
    } catch (error) {
      if (signal.aborted || this.closing) return;

      const err = error as Error & { retryable?: boolean };

      const retryable = !this.started && (!err.retryable === true || err.name === "TypeError");

      if (retryable && this.retryCount < MAX_RETRIES) {
        this.scheduleReconnect(body, handlers);
      } else {
        handlers.onTransportError?.(err, false);
      }
    } finally {
      this.stopWatchdog();
      if (!this.retryTimer) this.controller = null;
    }
  }

  private async readStream(stream: ReadableStream<Uint8Array>, handlers: SSEHandlers) {
    const reader = stream.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let finished = false;

    try {
      while (true) {
        const { done, value } = await reader.read();

        if (done) break;
        if (!value) continue;

        this.lastActivity = Date.now();
        buffer += decoder.decode(value, { stream: true });

        const parts = buffer.split("\n\n");
        buffer = parts.pop() ?? "";

        for (const part of parts) {
          if (this.dispatch(part, handlers)) {
            finished = true;
            break;
          }
        }
      }

      if (!finished) {
        buffer += decoder.decode();
        if (buffer.trim()) {
          finished = this.dispatch(buffer, handlers);
        }
      }

      if (!finished) {
        handlers.onTransportError?.(new Error("连接在完成前关闭"), false);
      }
    } finally {
      reader.releaseLock();
    }
  }

  private dispatch(part: string, handlers: SSEHandlers): boolean {
    let event = "message";
    const dataLines: string[] = [];

    for (const raw of part.split("\n")) {
      const line = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
      if (!line || line.startsWith(":")) continue; // 心跳注释行

      const idx = line.indexOf(":");
      const field = idx === -1 ? line : line.slice(0, idx);
      let value = idx === -1 ? "" : line.slice(idx + 1);
      if (value.startsWith(" ")) value = value.slice(1);

      if (field === "event") event = value;
      else if (field === "data") dataLines.push(value);
    }

    if (dataLines.length === 0) return false;

    let payload: unknown;
    try {
      payload = JSON.parse(dataLines.join("\n"));
    } catch {
      // 半帧，丢弃。绝不在这里抛异常，否则会被当成传输错误触发重连
      return false;
    }

    switch (event) {
      case "start":
        this.started = true;
        handlers.onStart?.(payload as SseStartPayload);
        return false;
      // 出处帧不结束流：它只是先把「答案从哪来」告诉界面，正文还要继续往下流
      case "sources":
        handlers.onSources?.(payload as SseSourcesPayload);
        return false;
      case "delta":
        handlers.onDelta?.(payload as SseDeltaPayload);
        return false;
      case "done":
        this.retryCount = 0; // 只有整轮成功，才允许下次从头计数
        handlers.onDone?.(payload as SseDonePayload);
        return true;
      case "error":
        handlers.onErrorFrame?.(payload as SseErrorPayload);
        return true;
      default:
        return false;
    }
  }

  private startWatchdog(handlers: SSEHandlers) {
    this.lastActivity = Date.now();
    this.stopWatchdog();

    // 用固定间隔检查时间戳，而不是每个 chunk 都 clearTimeout + setTimeout
    this.activityTimer = setInterval(() => {
      if (Date.now() - this.lastActivity <= WATCHDOG_MS) return;

      this.stopWatchdog();
      this.closing = true;
      this.controller?.abort();
      handlers.onTransportError?.(new Error("连接无响应"), false);
    }, ACTIVITY_CHECK_MS);
  }

  private stopWatchdog() {
    if (this.activityTimer) {
      clearInterval(this.activityTimer);
      this.activityTimer = null;
    }
  }

  private scheduleReconnect(body: T, handlers: SSEHandlers) {
    if (this.retryTimer) return;

    const delay = this.getRetryDelay(this.retryCount++);
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      if (this.closing) return;
      void this.run(body, handlers);
    }, delay);
  }

  /** full jitter 退避 */
  private getRetryDelay(attempt: number): number {
    const base = Math.min(INITIAL_DELAY * 2 ** attempt, MAX_DELAY);
    return Math.random() * base;
  }
}
