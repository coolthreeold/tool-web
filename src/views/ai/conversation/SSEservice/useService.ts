import { computed, ref } from "vue";
import { SSEService } from "./SSEService.ts";
import { useAuth } from "@/store/modules/index.ts";
import type { SseErrorPayload } from "./ai-protocal.ts";
import type { MessageStatus, MessageRole } from "@/api/ai/index.ts";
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
}

interface StreamParam {
  conversationId: number;
  content: string;
  [key: string]: string | number;
}

let sequence = 0;
const nextKey = (prefix: string) => `${prefix}-${Date.now()}-${sequence++}`;
const createRequestId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export function useChatStream() {
  // const messages = ref<ChatMessage[]>([]);
  const streaming = ref(false);
  const authStore = useAuth();
  const agentStore = useAgent();
  const messages = computed(() => {
    return agentStore.messages;
  });

  const conversation = computed(() => {
    return agentStore.currentConversation;
  });

  const service = new SSEService<StreamParam>(`/ai/stream`, authStore.token!);

  async function send(text: string) {
    const content = text.trim();
    if (!content) return;

    const userKey = nextKey("u");
    const replyKey = nextKey("a");

    agentStore.updateMessagesPush([
      { key: userKey, role: "user", content, status: "sending", promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      { key: replyKey, role: "assistant", content: "", status: "sending", promptTokens: 0, completionTokens: 0, totalTokens: 0 },
    ]);

    const userInex = agentStore.messages.findIndex((m) => m.key === userKey)!;
    const replyIndex = agentStore.messages.findIndex((m) => m.key === replyKey)!;

    // 整个流只会 settle 一次，重连不改变这个语义
    return new Promise<void>((resolve) => {
      let settled = false;

      const finish = (status: ChatMessage["status"], error?: string) => {
        if (settled) return;
        settled = true;
        agentStore.updateMessageField(replyIndex, "status", status);
        if (error) agentStore.updateMessageField(replyIndex, "error", error);
        streaming.value = false;
        resolve();
      };

      service.connect(
        { conversationId: conversation.value!.id, content, requestId: createRequestId() },
        {
          onStart(payload) {
            agentStore.updateMessageField(userInex, "id", payload.userMessageId);
            agentStore.updateMessageField(userInex, "status", "done");
          },
          onDelta(payload) {
            if (agentStore.messages[replyIndex].status === "sending") agentStore.updateMessageField(replyIndex, "status", "streaming");
            agentStore.updateMessageField(replyIndex, "content", agentStore.messages[replyIndex].content + payload.content);
          },
          onDone(payload) {
            agentStore.updateMessageField(replyIndex, "id", payload.messageId);
            agentStore.updateMessageField(replyIndex, "promptTokens", payload.promptTokens);
            agentStore.updateMessageField(replyIndex, "completionTokens", payload.completionTokens);
            agentStore.updateMessageField(replyIndex, "totalTokens", payload.totalTokens);
            finish("done");
          },
          onErrorFrame(payload: SseErrorPayload) {
            finish(payload.code === "ABORTED" ? "aborted" : "failed", payload.message);
          },
          onTransportError(err, retryable) {
            // 已经收到部分内容就保留，只标状态；完全没收到则算失败
            const partial = agentStore.messages[replyIndex].content.length > 0;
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

  return { messages, streaming, send, stop, agentStore, conversation };
}
