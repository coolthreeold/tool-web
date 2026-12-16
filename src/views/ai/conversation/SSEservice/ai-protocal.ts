import type { MessageSource } from "@/api/ai";

/** 一次流式问答用到的全部事件名 */
export type SseEventName = "start" | "sources" | "delta" | "done" | "error";

/**
 * 一条引用出处。
 * 直接复用消息上的 MessageSource：SSE 帧和消息字段必须是同一份结构，
 * 否则「流式拿到一份、历史记录拿到另一份」，界面显示迟早对不上。
 */
export type SseSource = MessageSource;

/**
 * 出处列表，在正文之前下发。
 * 放在前面发是为了让「参考来源」区域能在打字过程中就渲染出来，
 * 用户不用等整段回答结束才知道答案是从哪来的。
 */
export interface SseSourcesPayload {
  /** 改写后的检索词；与用户原话一致时不下发 */
  query?: string;
  sources: SseSource[];
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

/** 建流成功后立即下发：告诉前端用户消息已落库，并给出本次回答的临时 id */
export interface SseStartPayload {
  conversationId: number;
  /** 服务端落库的用户消息 id，前端用它替换乐观插入的临时消息 */
  userMessageId: number;
  /** 本次回答的临时 id（此时 assistant 消息还没落库，所以还没有真实 id） */
  replyId: string;
}

/** 增量文本。前端直接拼接到当前回答末尾 */
export interface SseDeltaPayload {
  content: string;
}

/** 正常结束：此时 assistant 消息已落库，messageId 是真实数据库 id */
export interface SseDonePayload {
  messageId: number;
  usage: TokenUsage;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface SseErrorPayload {
  /** MODEL_ERROR | PERSIST_FAILED | ABORTED */
  code: SseErrorCode;
  message: string;
}

export type SseErrorCode = "MODEL_ERROR" | "PERSIST_FAILED" | "ABORTED";

/** 前端要传的东西 */
export interface StreamRequestBody {
  conversationId: number;
  content: string;
  /**
   * 幂等键。断流重连时带同一个值，后端据此去重，避免重复落库和重复扣费。
   * 后端 DTO 里必须是可选字段，否则 whitelist + forbidNonWhitelisted 会直接 400。
   */
  requestId?: string;
}

/** 心跳是 SSE 注释行 `: ping`，不会作为事件到达，所以没有对应 payload */
export const SSE_HEARTBEAT_INTERVAL = 15_000;
