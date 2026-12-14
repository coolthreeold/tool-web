<!--
 * @FileDescription: 该文件的描述信息
-->
<template>
  <n-el tag="div" class="conversation-window">
    <div class="conversation-window-view">
      <n-spin :show="loading">
        <n-scrollbar ref="scrollRef" @scroll="handleScroll">
          <div ref="listRef" class="message-list">
            <div v-for="msg in messages" :key="msg.id" class="message-item">
              <template v-if="msg.content">
                <div v-if="msg.role === 'user'" :class="`message-${msg.role}`">
                  <span>{{ msg.content }}</span>
                </div>
                <MarkdownRenderer v-else :content="msg.content" :streaming="msg.status === 'streaming'" />
              </template>

              <div class="message-item-status">
                {{ handlerStatus(msg) }}
              </div>
            </div>
          </div>
        </n-scrollbar>
      </n-spin>
    </div>

    <div class="conversation-window-area">
      <n-input
        v-model:value.trim="inputValue"
        :autosize="{
          minRows: 3,
          maxRows: 3
        }"
        type="textarea"
        placeholder="请输入内容"
        @keydown.enter="handleSend"
      />

      <n-flex justify="end" align="center" :style="{ background: themeVars.inputColor }">
        <div class="conversation-window-area-icon-wrap">
          <n-icon :size="30" @click.enter="handleSend">
            <StopCircleOutline v-if="streaming" />
            <ArrowUpCircleSharp v-else />
          </n-icon>
        </div>
      </n-flex>
    </div>
  </n-el>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, nextTick } from "vue";
import MarkdownRenderer from "./markdownRenderer.vue";
import { ArrowUpCircleSharp, StopCircleOutline } from "@vicons/ionicons5";
import { useThemeVars } from "naive-ui";
import type { Conversation } from "@/api/ai/index.ts";
import { useChatStream } from "@/views/ai/conversation/SSEservice/useService.ts";
import { type ChatMessage } from "../SSEservice/useService.ts";

defineOptions({
  name: "ConversationWindow"
});

interface Props {
  conversation?: Conversation;
}

const props = withDefaults(defineProps<Props>(), {
  conversation: undefined
});
const emit = defineEmits(["createConversation"]);

const themeVars = useThemeVars();
const { messages, streaming, loading, send, stop, loadHistory } = useChatStream(props);

const scrollRef = ref();
const listRef = ref();
const pinnedBottom = ref(true);
const handleScroll = () => {
  const el = listRef.value;
  if (!el) return;
  pinnedBottom.value = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
};

const handlerStatus = (message: ChatMessage) => {
  if (message.status === "assistant") {
    return;
  } else if (message.status === "aborted") {
    return "已停止生成";
  } else if (message.status === "failed") {
    return message.error ?? "生成失败";
  }

  return "";
};

const inputValue = ref("");
const handleSend = async () => {
  if (streaming.value) {
    stop();
    return;
  }

  if (!props.conversation) {
    await emit("createConversation", inputValue.value, async () => {
      await reSend();
    });

    return;
  }

  await reSend();
};

const reSend = async () => {
  const text = inputValue.value;
  if (!text.trim() || streaming.value) return;
  inputValue.value = "";
  pinnedBottom.value = true;
  await send(text);
};

watch(
  () => props.conversation?.id,
  () => {
    if (props.conversation && props.conversation.id) {
      messages.value = [];
      loadHistory();
    }
  },
  { immediate: true }
);

const scrollToBottom = async () => {
  await nextTick();
  scrollRef.value?.scrollTo({ top: listRef.value?.scrollHeight ?? 0, behavior: "smooth" });
};

watch(
  () => messages.value.map((m) => m.content).join(""),
  () => {
    if (pinnedBottom.value) scrollToBottom();
  }
);

onMounted(async () => {
  pinnedBottom.value = true;
  await scrollToBottom();
});
</script>

<style scoped lang="scss">
.conversation-window {
  flex: 1;
  padding: 10px;
  display: flex;
  padding-bottom: 0;
  flex-direction: column;

  .conversation-window-view {
    flex: 1;
    width: 100%;
    padding-right: 10px;
    margin-bottom: 10px;
    overflow: auto;

    .n-spin-container {
      height: 100%;
      overflow: hidden;

      :deep(.n-spin-content) {
        height: 100%;
      }
    }

    .message-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
  }

  .conversation-window-area {
    .n-input {
      background-color: var(--n-color) !important;
      border-bottom-left-radius: 0px !important;
      border-bottom-right-radius: 0px !important;

      :deep(.n-input__state-border) {
        border-color: transparent !important;
        box-shadow: none !important;
      }

      :deep(.n-input__textarea-el) {
        padding-bottom: 0 !important;
      }
    }

    .n-flex {
      padding: 10px;
      border-bottom-left-radius: var(--border-radius);
      border-bottom-right-radius: var(--border-radius);
    }

    .conversation-window-area-icon-wrap {
      height: 30px;
      cursor: pointer;

      .n-icon {
        color: var(--primary-color);
      }

      &.disabled {
        .n-icon {
          cursor: no-drop;
          color: color-mix(in srgb, var(--primary-color-hover) 40%, transparent) !important;
        }
      }
    }
  }
}

.message-item {
  margin-bottom: 20px;
}

.message-user {
  display: flex;
  justify-content: flex-end;

  span {
    padding: 10px;
    background-color: color-mix(in oklch, var(--primary-color) 30%, rgba(0, 0, 0, 0.005));
    border-radius: 8px;
  }
}

.message-assistant {
  width: 100%;
}

@media screen and (max-width: 780px) {
  .conversation-window {
    width: 100%;
  }
}
</style>
