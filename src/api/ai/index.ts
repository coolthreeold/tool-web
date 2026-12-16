import instance from "@/utils/HttpRequest.ts";

export interface Conversation {
  id: number;
  userId: number;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCoversationParam {
  userId: number;
  title: string;
}

export const getConversationHistory = (userId: number) => {
  return instance.get<Conversation[]>("/ai/getConversationHistory/" + userId);
};

export const createConversation = (param: CreateCoversationParam) => {
  return instance.post<Conversation, CreateCoversationParam>("/ai/createConversation", param);
};

export const updateConversation = (param: { id: number; title: string }) => {
  return instance.post<Conversation, { id: number; title: string }>("/ai/updateConversation", param);
};

export interface MessageItemParam {
  conversationId: number;
  role?: "user" | "assistant" | "system";
  content: string;
  status?: "aborted" | "completed" | "failed";
}

export type MessageRole = "user" | "assistant";
export type MessageStatus = "sending" | "streaming" | "done" | "aborted" | "failed" | "completed";

/**
 * 一条引用出处（知识库命中）。
 * 只在前端内存里跟着消息走，不进数据库：出处是「这次回答的依据」，
 * 属于运行时上下文，落库反而会因为文档被删而变成指向不存在内容的死链。
 */
export interface MessageSource {
  /** 与回答正文里的 [n] 对应 */
  index: number;
  documentId: number;
  title: string;
  /** 源文件名；正文导入的文档为 null */
  fileName?: string | null;
  /** 章节路径，如「报销标准 / 住宿费」 */
  headingPath?: string;
  chunkIndex: number;
  score: number;
}

export type HistoryMessage = {
  key: string;
  id?: number;
  role: MessageRole;
  content: string;
  status: MessageStatus | MessageRole;
  error?: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  /** 本次回答引用的资料；没命中知识库时为空数组或 undefined */
  sources?: MessageSource[];
};

export const createMessage = (param: MessageItemParam) => {
  return instance.post<HistoryMessage, MessageItemParam>("/ai/createMessage", param);
};

export const getMessageHistory = (conversationId: number) => {
  return instance.get<HistoryMessage[]>("/ai/messages/" + conversationId);
};

export const batchDeleteConversation = (param: { ids: number[] }) => {
  return instance.post<boolean, { ids: number[] }>("/ai/conversation/batchDelete", param);
};
