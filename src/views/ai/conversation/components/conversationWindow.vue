<!--
 * @FileDescription: 该文件的描述信息
-->
<template>
  <n-el tag="div" class="conversation-window">
    <div class="conversation-window-view">
      <n-spin :show="loading">
        <n-scrollbar ref="scrollRef" @scroll="handleScroll">
          <div ref="listRef" class="message-list">
            <div v-for="(msg, index) in messages" :key="msg.key" class="message-item">
              <template v-if="msg.content">
                <div v-if="msg.role === 'user'" :class="`message-${msg.role}`">
                  <span>{{ msg.content }}</span>
                </div>
                <MarkdownRenderer v-else :content="msg.content" :streaming="msg.status === 'streaming'" />
              </template>

              <div v-else class="message-item-status">
                {{ handlerStatus(msg) }}
              </div>

              <!--
                参考来源：只挂在 assistant 消息上。
                正文里的 [n] 是模型自己写的，纯文本没法做成可点击锚点，
                所以在气泡下方统一列一遍，让用户能对上「这句话出自哪个文件的哪一节」。
                sources 是 sources 事件先到的，打字过程中就能看到，不用等回答结束。
              -->
              <div v-if="msg.role === 'assistant' && msg.sources?.length" class="message-sources">
                <span class="message-sources-label">参考来源</span>
                <n-tooltip v-for="src in msg.sources" :key="src.index" trigger="hover" placement="top">
                  <template #trigger>
                    <span class="source-chip">
                      [{{ src.index }}] {{ src.fileName || `《${src.title}》` }}
                      <span v-if="src.headingPath" class="source-section">· {{ src.headingPath }}</span>
                    </span>
                  </template>
                  {{ src.fileName || src.title }}{{ src.headingPath ? ` · ${src.headingPath}` : "" }} · 第
                  {{ src.chunkIndex + 1 }} 段 · 相似度 {{ src.score }}
                </n-tooltip>
              </div>

              <div class="message-item-tool">
                <n-tooltip v-if="canRegenerate(msg, index)" trigger="hover">
                  <template #trigger>
                    <n-icon class="tool-icon" @click="handleRegenerate(index)"><RefreshOutline /></n-icon>
                  </template>
                  重新生成这条回答
                </n-tooltip>
                <n-icon class="tool-icon"><CopyOutline /></n-icon>
              </div>
            </div>
          </div>
        </n-scrollbar>
      </n-spin>
    </div>

    <n-empty v-if="!messages.length" :show-icon="false" size="huge" description="有什么问题，都可以问我哦" />

    <div class="conversation-window-area">
      <n-input
        v-model:value.trim="inputValue"
        :autosize="{
          minRows: 2,
          maxRows: 2
        }"
        type="textarea"
        placeholder="请输入内容"
        @keydown="handleKeydown"
      />

      <n-flex justify="end" align="center" :style="{ background: themeVars.inputColor }">
        <div class="conversation-window-area-icon-wrap">
          <n-icon :size="30" @click="handleSend">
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
import { ArrowUpCircleSharp, StopCircleOutline, CopyOutline, RefreshOutline } from "@vicons/ionicons5";
import { useThemeVars } from "naive-ui";
import { useChatStream } from "@/views/ai/conversation/SSEservice/useService.ts";
import { type ChatMessage } from "../SSEservice/useService.ts";

defineOptions({
  name: "ConversationWindow"
});

const themeVars = useThemeVars();
const { messages, streaming, send, stop, regenerate, agentStore, conversation } = useChatStream();

const loading = ref(false);
const scrollRef = ref();
const listRef = ref();
const pinnedBottom = ref(true);
const handleScroll = () => {
  const el = listRef.value;
  if (!el) return;
  pinnedBottom.value = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
};

const handlerStatus = (message: ChatMessage) => {
  if (message.status === "sending") {
    return "正在思考...";
  } else if (message.status === "aborted") {
    return "已停止生成";
  } else if (message.status === "failed") {
    return message.error ?? "生成失败";
  }

  return "";
};

const inputValue = ref("");
const handleKeydown = async (e: KeyboardEvent) => {
  if (e.key !== 'Enter') return;

  if (e.isComposing || e.keyCode === 229) return;

  if (e.shiftKey) return;

  e.preventDefault();
  await handleSend();
}

const handleSend = async () => {
  /**
   * 顺序不能换：先判「正在生成」，再判「输入框有没有内容」。
   * 之前的写法是先 `if (!text.trim()) return`，而停止按钮和发送按钮是同一个图标、
   * 走同一个 handleSend —— 生成时输入框必然是空的，于是点停止直接被第一行 return 掉，
   * 停止按钮等于失效（流会一直跑到结束）。这个 bug 在重新生成的「回滚」上尤其致命：
   * 用户以为停了，其实新回答照样覆盖了旧回答。
   */
  if (streaming.value) {
    stop();
    return;
  }

  const text = inputValue.value;
  if (!text.trim()) return;

  if (!conversation.value) await agentStore.createConversation(inputValue.value, false);

  inputValue.value = "";
  pinnedBottom.value = true;
  await send(text);
};

/**
 * 只有「最后一条、已落库、且当前没有流在跑」的回答能重新生成：
 * - 最后一条：重生成中间某条，会让它后面所有对话都建立在被替换的内容上，语义断裂
 *   （真要支持得连带截断后续消息，那是另一个功能：分支编辑）；
 * - 已落库（msg.id）：后端要按 id 找出前文并原地覆盖，没有 id 无从下手；
 * - 没有流在跑：两个流写同一条消息，内容会交错成乱码。
 */
const canRegenerate = (msg: ChatMessage, index: number) => {
  return msg.role === "assistant" && index === messages.value.length - 1 && !!msg.id && !streaming.value;
};

const handleRegenerate = async (index: number) => {
  const msg = messages.value[index];
  if (!msg?.id) return;

  pinnedBottom.value = true;
  await regenerate(msg.id, index);
};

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
    box-shadow: var(--box-shadow-2);
    border-radius: 20px;
    padding: 20px;
    margin: 10px 10px 20px 10px;

    .n-input {
      border: 0;
      font-size: 18px;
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

      :deep(.n-input__border) {
        border: none;
      }
    }

    .n-flex {
      padding: 6px;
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

  // 操作图标默认隐藏，悬停消息才出现：常驻会让长对话显得很吵
  .message-item-tool {
    display: flex;
    gap: 8px;
    margin-top: 6px;
    opacity: 0;
    transition: opacity 0.15s ease;

    .tool-icon {
      cursor: pointer;
      color: var(--text-color-3);

      &:hover {
        color: var(--primary-color);
      }
    }
  }

  &:hover .message-item-tool {
    opacity: 1;
  }

  /* 参考来源：常驻显示，不跟工具栏一样 hover 才出现——
     出处是回答可信度的一部分，藏起来用户就不知道答案有依据 */
  .message-sources {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px dashed var(--border-color);

    .message-sources-label {
      font-size: 12px;
      color: var(--text-color-3);
    }

    .source-chip {
      padding: 2px 8px;
      border-radius: 10px;
      background-color: var(--action-color);
      color: var(--text-color-2);
      font-size: 12px;
      cursor: default;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .source-section {
      color: var(--text-color-3);
    }
  }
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
