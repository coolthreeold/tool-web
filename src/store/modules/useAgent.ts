import { ref } from "vue";
import { defineStore } from "pinia";
import {
  getConversationHistory,
  createConversation as createConversationApi,
  updateConversation as updateConversationApi,
  batchDeleteConversation,
  type Conversation,
  getMessageHistory,
  type HistoryMessage,
} from "@/api/ai";
import
{ useAuth } from "@/store/modules/index";
import { message } from "@/utils/Message";

export const useAgent = defineStore("agent", () => {
  const conversations = ref<Conversation[]>([]);
  const currentConversation = ref<Conversation>();
  const content = ref("");
  const selections = ref<number[]>([]);
  const streaming = ref(false);

  const authStore = useAuth();

  const upddateCurrentConversation = (conversation?: Conversation, isHistory: boolean = true) => {
    currentConversation.value = conversation;

    if (isHistory) getMessageHistorys();
  };

  const addConversation = (conversation: Conversation) => {
    conversations.value.push(conversation);
  };

  const getConversations = (isInit: boolean = false) => {
    getConversationHistory(authStore.userInfo!.id).then(res => {
      if (res.code === 200) {
        conversations.value = res.data || [];

        if (isInit) {
          messages.value = [];
          if (res.data?.length) {
            upddateCurrentConversation(conversations.value[0]);
          } else {
            upddateCurrentConversation(undefined);
          }
        }
      }
    });
  };

  const createConversation = async (title?: string, isHistory: boolean = true) => {
    const value = title ? title.trim().slice(0, 50) : "新会话";

    try {
      const res = await createConversationApi({
        userId: authStore.userInfo!.id,
        title: value,
      });

      if (res.code == 200) {
        addConversation(res.data || {});
        upddateCurrentConversation(res.data || {}, isHistory);
      }
    } catch {
      message.error("创建会话失败 error:");
    }
  };

  const updateConversation = (param: { id: number; title: string }, callback?: (status: boolean) => void) => {
    updateConversationApi(param).then((res: RESULT<Conversation>)  => {
      if (res.code === 200) {
        message.success("修改成功");
        const findIndex = conversations.value.findIndex(item => item.id === param.id);

        if (findIndex !== -1) {
          conversations.value[findIndex].title = res.data.title;
        }

        callback?.(true);
      } else {
        callback?.(false);
      }
    }).catch(() => {
      callback?.(false);
    });
  };

  const deleteConversation = (param: { ids: number[] }) => {
    batchDeleteConversation(param).then(res => {
      if (res.code === 200) {
        message.success("删除成功");
        if (currentConversation.value && param.ids.includes(currentConversation.value?.id)) {
          currentConversation.value = undefined;
          messages.value = [];
        }
        selections.value = [];
        conversations.value = conversations.value.filter(item => !param.ids.includes(item.id!));
      }
    });
  };

  const updateSelections = (ids: number[]) => {
    selections.value = ids;
  };

  const messages = ref<HistoryMessage[]>([]);
  const getMessageHistorys = (callback?: () => void) => {
    if (!currentConversation.value) return;
    getMessageHistory(currentConversation.value!.id).then(res => {
      if (res.code === 200) {
        messages.value = res.data.map((m) => {
          return {
            key: "" + m.id,
            id: m.id,
            role: m.role,
            content: m.content,
            status: m.status === "completed" ? "done" : m.status,
            promptTokens: m.promptTokens,
            completionTokens: m.completionTokens,
            totalTokens: m.totalTokens,
          };
        });
      }
    }).finally(() => {
      callback?.();
    });
  };

  const updateMessages = (list: HistoryMessage[]) => {
    messages.value = list;
  };

  const updateMessagesPush = (list: HistoryMessage[]) => {
    messages.value.push(...list);
  };

  const updateMessageField = <K extends keyof HistoryMessage>(index: number, field: K, value: HistoryMessage[K]) => {
    if (messages.value[index]) {
      messages.value[index][field] = value;
    }
  };

  const init = () => {
    getConversations(true);
  };

  return {
    init,
    selections,
    updateSelections,
    conversations,
    addConversation,
    createConversation,
    getConversations,
    updateConversation,
    deleteConversation,

    currentConversation,
    upddateCurrentConversation,
    updateMessageField,
    content,
    streaming,

    messages,
    getMessageHistorys,
    updateMessages,
    updateMessagesPush,
  };
});