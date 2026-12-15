<!--
 * @FileDescription: 会话页面
-->
<template>
  <div :class="{ 'show-history': !showHistory }" class="conversation">
    <ConversationHeader v-model="showHistory" :conversation="conversation" />
    <n-el v-show="showHistory" tag="div" class="conversation-marsk" @click="showHistory = !showHistory" />

    <div class="conversation-content">
      <ConversationHistory />

      <ConversationWindow :inert="showHistory ? true : undefined" />
    </div>


  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import ConversationHeader from "./components/conversationHeader.vue";
import ConversationHistory from "./components/conversationHistory.vue";
import ConversationWindow from "./components/conversationWindow.vue";
import { useAgent } from "@/store/modules/index.ts";

defineOptions({
  name: "Conversation"
});

const showHistory = ref(false);

const agentStore = useAgent();
const conversation = computed(() => {
  return agentStore.currentConversation;
});

agentStore.init();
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
