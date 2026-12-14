import { ref } from "vue";
import { SSEService } from "./SSEService.ts";
import { useAuth } from "@/store/modules/index.ts";
import type { SseErrorPayload } from "./ai-protocal.ts";
import type { MessageStatus, MessageRole, HistoryMessage, Conversation } from "@/api/ai/index.ts";

export interface ChatMessage {
  key: string;
  id?: number;
  role: MessageRole;
  content: string;
  status: MessageStatus | MessageRole;
  error?: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

interface StreamParam {
  conversationId: number;
  content: string;
  [key: string]: string | number;
}

let sequence = 0;
const nextKey = (prefix: string) => `${prefix}-${Date.now()}-${sequence++}`;

const createRequestId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export function useChatStream(props: { conversation?: Conversation }) {
  const messages = ref<ChatMessage[]>([]);
  const streaming = ref(false);
  const loading = ref(false);
  const authStore = useAuth();
  const service = new SSEService<StreamParam>(`/ai/stream`, authStore.token!);

  /** 刷新 / 进页面：以服务端为准整体覆盖本地列表 */
  async function loadHistory() {
    loading.value = true;

    try {
      const res = await fetch(`${import.meta.env.VITE_BASE_URL}/api/ai/messages/${props.conversation!.id}`, {
        headers: { Authorization: authStore.token! }
      });

      if (!res.ok) {
        const detail = await res.text().catch(() => "");
        throw new Error(`HTTP ${res.status}${detail ? ` ${detail.slice(0, 80)}` : ""}`);
      }

      const response = await readJson<HistoryMessage[]>(res);

      messages.value = (response.data || []).map((m) => ({
        key: nextKey(m.role),
        id: m.id,
        role: m.role,
        content: m.content,
        status: m.status === "completed" ? "done" : m.status,
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0
      }));
    } finally {
      loading.value = false;
    }
  }

  const readJson = async <T>(res: Response): Promise<{ data: T }> => {
    const text = await res.text(); // 只消费这一次
    if (!text) return undefined as unknown as { data: T };
    try {
      return JSON.parse(text) as { data: T };
    } catch {
      throw new Error(`返回的不是 JSON: ${text.slice(0, 120)}`);
    }
  };

  async function send(text: string) {
    const content = text.trim();
    if (!content || streaming.value) return;

    streaming.value = true;

    const userKey = nextKey("u");
    const replyKey = nextKey("a");

    messages.value.push({ key: userKey, role: "user", content, status: "sending", promptTokens: 0, completionTokens: 0, totalTokens: 0 }, { key: replyKey, role: "assistant", content: "", status: "sending", promptTokens: 0, completionTokens: 0, totalTokens: 0 });

    const userMsg = messages.value.find((m) => m.key === userKey)!;
    const replyMsg = messages.value.find((m) => m.key === replyKey)!;

    // 整个流只会 settle 一次，重连不改变这个语义
    return new Promise<void>((resolve) => {
      let settled = false;

      const finish = (status: ChatMessage["status"], error?: string) => {
        if (settled) return;
        settled = true;
        replyMsg.status = status;
        if (error) replyMsg.error = error;
        streaming.value = false;
        resolve();
      };

      service.connect(
        { conversationId: props.conversation!.id, content, requestId: createRequestId() },
        {
          onStart(payload) {
            userMsg.id = payload.userMessageId;
            userMsg.status = "done";
          },
          onDelta(payload) {
            if (replyMsg.status === "sending") replyMsg.status = "streaming";
            replyMsg.content += payload.content;
          },
          onDone(payload) {
            replyMsg.id = payload.messageId;
            replyMsg.promptTokens = payload.promptTokens;
            replyMsg.completionTokens = payload.completionTokens;
            replyMsg.totalTokens = payload.totalTokens;
            finish("done");
          },
          onErrorFrame(payload: SseErrorPayload) {
            finish(payload.code === "ABORTED" ? "aborted" : "failed", payload.message);
          },
          onTransportError(err, retryable) {
            // 已经收到部分内容就保留，只标状态；完全没收到则算失败
            const partial = replyMsg.content.length > 0;
            const tip = retryable ? `${err.message}（可重试）` : partial ? "连接中断，已保留部分回答" : err.message;
            finish(partial ? "aborted" : "failed", tip);
          }
        }
      );
    });
  }

  const stop = () => {
    service.abort();

    const last = [...messages.value].reverse().find((m) => m.role === "assistant");
    if (last && (last.status === "streaming" || last.status === "sending")) {
      last.status = "aborted";
    }

    streaming.value = false;
  };

  return { messages, streaming, loading, send, stop, loadHistory };
}
