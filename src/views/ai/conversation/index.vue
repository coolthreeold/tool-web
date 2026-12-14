<!--
 * @FileDescription: 会话页面
-->
<template>
  <div :class="{ 'show-history': !showHistory }" class="conversation">
    <ConversationHeader v-model="showHistory" :conversation="conversation" />
    <n-el v-show="showHistory" tag="div" class="conversation-marsk" @click="showHistory = !showHistory" />

    <div class="conversation-content">
      <ConversationHistory v-model="conversation" :conversations="conversations" @insert="createConversations" @refresh="handleRefreshConversation" @select="handleSelectConversation" />

      <ConversationWindow :inert="showHistory ? true : undefined" :conversation="conversation" @create-conversation="createConversationWindow" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import ConversationHeader from "./components/conversationHeader.vue";
import ConversationHistory from "./components/conversationHistory.vue";
import ConversationWindow from "./components/conversationWindow.vue";
import { useAuth } from "@/store/modules/useAuth.ts";
import { getConversationHistory, createConversation, type Conversation } from "@/api/ai/index.ts";

defineOptions({
  name: "Conversation"
});

const authStore = useAuth();

const showHistory = ref(false);
const conversations = ref<Conversation[]>([]);
const isRefresh = ref(false);
const handleRefreshConversation = () => {
  isRefresh.value = true;
  getConversations();
};

const handleSelectConversation = (item: Conversation | undefined) => {
  conversation.value = item;
};

const getConversations = () => {
  getConversationHistory(authStore.userInfo!.id)
    .then((res) => {
      if (res.code === 200) {
        conversations.value = res.data;
        if (!isRefresh.value) conversation.value = res.data[0];
      }
    })
    .finally(() => {
      isRefresh.value = false;
    });
};

const conversation = ref<Conversation | undefined>();

const createConversations = (title: string, callback?: () => void) => {
  createConversation({ userId: authStore.userInfo!.id, title: title ?? "新对话" })
    .then((res) => {
      if (res.code === 200) {
        conversations.value.push(res.data);
        conversation.value = res.data;
      }
    })
    .finally(() => {
      if (callback) callback();
    });
};

const createConversationWindow = (title: string, callback: () => void) => {
  createConversations(title, callback);
};

getConversations();
</script>

<style scoped lang="scss">
.conversation {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;

  .conversation-content {
    position: relative;
    display: flex;
    // height: calc(100% - 40px);
    flex: 1;
    overflow: hidden;
  }

  .conversation-window {
    flex: 1;
    height: 100%;
  }
}

@media screen and (max-width: 780px) {
  .conversation {
    .conversation-history {
      display: block;
    }

    .conversation-marsk {
      display: block;
      position: absolute;
      top: 40px;
      left: 0;
      width: 100%;
      height: calc(100% - 40px);
      z-index: 4;
      // background-color: var(--base-color);
      background-color: color-mix(in oklch, var(--text-color-3) 20%, rgba(0, 0, 0, 0.3));
    }
  }

  .show-history {
    .conversation-history {
      display: none;
    }

    .conversation-marsk {
      display: none;
      // position: absolute;
      // top: 40px;
      // left: 0;
      // width: 100%;
      // height: calc(100% - 40px);
      // z-index: 4;
      // // background-color: var(--base-color);
      // background-color: color-mix(in oklch, var(--text-color-3) 20%, rgba(0, 0, 0, .3));
    }
  }
}
</style>
