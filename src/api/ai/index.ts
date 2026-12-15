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
