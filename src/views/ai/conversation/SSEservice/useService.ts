import { computed, ref } from "vue";
import { SSEService } from "./SSEService.ts";
import { useAuth } from "@/store/modules/index.ts";
import { message as toast } from "@/utils/Message";
import type { SseErrorPayload } from "./ai-protocal.ts";
import type { MessageStatus, MessageRole, MessageSource } from "@/api/ai/index.ts";
import { useAgent } from "@/store/modules/index.ts";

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
  /** 本次回答引用的知识库资料；重生成成功后会换成新的那批 */
  sources?: MessageSource[];
}

interface StreamParam {
  conversationId: number;
  /** 新增一轮时必填 */
  content?: string;
  /** 重新生成时必填：要覆盖的那条 assistant 消息 id */
  messageId?: number;
  requestId: string;
  [key: string]: string | number | undefined;
}

let sequence = 0;
const nextKey = (prefix: string) => `${prefix}-${Date.now()}-${sequence++}`;
const createRequestId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

/**
 * 同一时刻只可能有一条流在跑（SSEService.connect 内部会 abort 上一条），
 * 但 stop() 是用户点停止按钮触发的：SSEService 被 abort 后不会再回调任何 handler，
 * 那个 Promise 就永远不 settle、streaming 卡在 true。
 * 所以把「当前流的收尾函数」提到模块级，让 stop 能自己把这次流了结掉。
 */
let settleActive:
  | ((status: ChatMessage["status"], error?: string, isCancel?: boolean) => void)
  | null = null;

/** 单例：流是全局唯一资源，多个 useChatStream 实例各自 new 一个只会互相打架 */
const service = new SSEService<StreamParam>(`/ai/stream`, "");
const streaming = ref(false);

interface OpenStreamOptions {
  /** /ai/stream 或 /ai/regenerate */
  path: string;
  body: StreamParam;
  /** 这条回答在 messages 里的下标 */
  replyIndex: number;
  /** 新增一轮时，用户消息的下标，用来回填服务端真实 id */
  userIndex?: number;
  /**
   * 重新生成才有：把消息恢复成重生成前的样子。
   * 存在这个回调，就代表「这次失败不该留下任何痕迹」——旧回答是完整可用的，
   * 用半句话覆盖它是净损失，界面必须回到原样。
   */
  restore?: () => void;
}

/**
 * 一次流式回答的完整生命周期：起流 → 收 delta → 收尾。
 * 抽成一个函数是为了让 send / regenerate 共享同一套收尾逻辑，
 * 否则「中断时到底保留还是回滚」会写成两份，迟早写歪。
 */
function openStream(opts: OpenStreamOptions): Promise<void> {
  const { replyIndex, userIndex, restore } = opts;
  // 不在模块顶层取 store：这个文件被 import 时 pinia 可能还没 install，
  // 只有真正发请求时才保证已经初始化
  const agentStore = useAgent();

  return new Promise<void>((resolve) => {
    let settled = false;
    /**
     * delta 用闭包累加，而不是读 store 里的 content 再拼。
     * 直接读 store 拼，一旦上一次流的 delta 迟到（重新生成时尤其常见，
     * 旧流刚被 abort、在途 chunk 还会到达），就会串进新内容里，
     * 表现为「回答开头混进了上一版的一句话」，极难复现也极难查。
     */
    let buffer = "";

    const finish = (status: ChatMessage["status"], error?: string, isCancel = false) => {
      if (settled) return;
      settled = true;

      if (status === "done") {
        agentStore.updateMessageField(replyIndex, "status", "done");
      } else if (restore) {
        // 重新生成失败/中断：旧回答仍有效，状态必须回到 done，不能留 failed
        restore();
        toast.warning(isCancel ? "已停止生成，已保留原回答" : (error ?? "重新生成失败，已保留原回答"));
      } else {
        agentStore.updateMessageField(replyIndex, "status", status);
        if (error) agentStore.updateMessageField(replyIndex, "error", error);
      }

      streaming.value = false;
      settleActive = null;
      resolve();
    };

    settleActive = (status, error, isCancel) => finish(status, error, isCancel);

    service.connect(
      opts.body,
      {
        onStart(payload) {
          // 重新生成时 userIndex 为 undefined：那条提问早就落库了，不用回填
          if (userIndex !== undefined) {
            // bigint 主键经过 JSON 会变成字符串，统一收敛成 number，
            // 否则回传给 /ai/regenerate 时 @IsInt 会判它非法
            agentStore.updateMessageField(userIndex, "id", Number(payload.userMessageId));
            agentStore.updateMessageField(userIndex, "status", "done");
          }
        },
        // 出处帧在正文之前到达：先挂到消息上，界面就能在打字过程中先把来源显示出来
        onSources(payload) {
          agentStore.updateMessageField(replyIndex, "sources", payload.sources);
        },
        onDelta(payload) {
          buffer += payload.content;
          if (agentStore.messages[replyIndex].status === "sending") {
            agentStore.updateMessageField(replyIndex, "status", "streaming");
          }
          agentStore.updateMessageField(replyIndex, "content", buffer);
        },
        onDone(payload) {
          agentStore.updateMessageField(replyIndex, "id", Number(payload.messageId));
          agentStore.updateMessageField(replyIndex, "promptTokens", payload.promptTokens);
          agentStore.updateMessageField(replyIndex, "completionTokens", payload.completionTokens);
          agentStore.updateMessageField(replyIndex, "totalTokens", payload.totalTokens);
          finish("done");
        },
        onErrorFrame(payload: SseErrorPayload) {
          finish(payload.code === "ABORTED" ? "aborted" : "failed", payload.message);
        },
        onTransportError(err, retryable) {
          if (restore) {
            // 重新生成：网络断了也当「这次没成功」，旧回答不能丢
            finish("failed", `${err.message}，已保留原回答`);
            return;
          }

          // 已经收到部分内容就保留，只标状态；完全没收到则算失败
          const partial = buffer.length > 0;
          const tip = retryable ? `${err.message}（可重试）` : partial ? "连接中断，已保留部分回答" : err.message;
          finish(partial ? "aborted" : "failed", tip);
        },
      },
      opts.path,
    );
  });
}

export function useChatStream() {
  const authStore = useAuth();
  const agentStore = useAgent();

  const messages = computed(() => {
    return agentStore.messages;
  });

  const conversation = computed(() => {
    return agentStore.currentConversation;
  });

  async function send(text: string) {
    const content = text.trim();
    if (!content) return;
    if (!conversation.value) return;

    const userKey = nextKey("u");
    const replyKey = nextKey("a");

    agentStore.updateMessagesPush([
      { key: userKey, role: "user", content, status: "sending", promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      { key: replyKey, role: "assistant", content: "", status: "sending", promptTokens: 0, completionTokens: 0, totalTokens: 0 },
    ]);

    const userIndex = agentStore.messages.findIndex((m) => m.key === userKey)!;
    const replyIndex = agentStore.messages.findIndex((m) => m.key === replyKey)!;

    streaming.value = true;
    service.setToken(authStore.token!);

    return openStream({
      path: "/ai/stream",
      // 每次发送都必须新的 requestId：它是「同一次请求断流重连」的幂等键，
      // 不是「同一条问题」的键，复用它会让后端把新请求当成重连直接去重
      body: { conversationId: conversation.value.id, content, requestId: createRequestId() },
      replyIndex,
      userIndex,
    });
  }

  /**
   * 重新生成指定的一条回答。
   * 只允许最后一条 assistant 消息（见页面里的按钮条件）：
   * 重生成中间某条回答，等于它后面的所有对话都建立在被替换掉的内容上，语义就断了。
   */
  async function regenerate(messageId: number, replyIndex: number) {
    if (!conversation.value) return;

    const target = agentStore.messages[replyIndex];
    if (!target || target.role !== "assistant") return;

    // 先备份整条消息：重生成是覆盖式操作，失败要能一字不差地还回去
    const backup = {
      content: target.content,
      status: target.status,
      error: target.error,
      id: target.id,
      promptTokens: target.promptTokens,
      completionTokens: target.completionTokens,
      totalTokens: target.totalTokens,
      sources: target.sources,
    };

    agentStore.updateMessageField(replyIndex, "content", "");
    agentStore.updateMessageField(replyIndex, "status", "sending");
    agentStore.updateMessageField(replyIndex, "error", undefined);
    // 旧的来源要一起清掉：新一次检索可能命中完全不同的文档，
    // 留着旧来源会让用户看到「回答还没出，出处已经列好了」这种明显错位
    agentStore.updateMessageField(replyIndex, "sources", []);

    streaming.value = true;
    service.setToken(authStore.token!);

    return openStream({
      path: "/ai/regenerate",
      body: { conversationId: conversation.value.id, messageId: Number(messageId), requestId: createRequestId() },
      replyIndex,
      restore: () => {
        const m = agentStore.messages[replyIndex];
        if (!m) return;
        m.content = backup.content;
        // 备份时这条消息不可能正流式（按钮在那时是禁用的），防御性收敛成 done
        m.status = backup.status === "sending" || backup.status === "streaming" ? "done" : backup.status;
        m.error = backup.error;
        m.id = backup.id;
        m.promptTokens = backup.promptTokens;
        m.completionTokens = backup.completionTokens;
        m.totalTokens = backup.totalTokens;
        // 来源也必须一起还原，否则回答救回来了、出处却空了
        m.sources = backup.sources;
      },
    });
  }

  const stop = () => {
    service.abort();

    // abort 之后 SSEService 直接 return，不会再回调 onErrorFrame，
    // 必须在这里主动收尾，否则 streaming 永远是 true，输入框再也发不出去
    if (settleActive) {
      settleActive("aborted", undefined, true);
    } else {
      const last = [...messages.value].reverse().find((m) => m.role === "assistant");
      if (last && (last.status === "streaming" || last.status === "sending")) {
        last.status = "aborted";
      }
      streaming.value = false;
    }
  };

  return { messages, streaming, send, stop, regenerate, agentStore, conversation };
}
