<!--
 * @FileDescription: 会话历史
-->
<template>
  <n-el tag="div" class="conversation-history">
    <template v-if="agentStore.conversations && agentStore.conversations.length">
      <n-flex justify="end" class="conversation-history-controls">
        <template v-if="!isBatchOperation">
          <n-tooltip trigger="hover">
            <template #trigger>
              <n-icon size="18" @click="handleBatchOperation"><ListSharp /></n-icon>
            </template>
            批量操作
          </n-tooltip>

          <n-tooltip trigger="hover">
            <template #trigger>
              <n-icon size="18" @click="agentStore.createConversation()"><ChatbubblesOutline /></n-icon>
            </template>
            开启新对话
          </n-tooltip>
        </template>

        <template v-else>
          <n-flex justify="space-between" style="flex: 1">
            <n-checkbox v-model:checked="checkedAll">全选</n-checkbox>

            <n-tooltip trigger="hover">
              <template #trigger>
                <n-icon size="18" color="var(--error-color)" @click="handleBatchDelete"><TrashOutline /></n-icon>
              </template>
              删除
            </n-tooltip>
          </n-flex>
        </template>
      </n-flex>

      <n-checkbox-group v-model:value="selectedIds">
        <div
          v-for="item in agentStore.conversations"
          :key="item.id"
          :class="{ 'active-item': agentStore.currentConversation?.id === item.id }"
          class="history-item"
          @click="agentStore.upddateCurrentConversation(item)"
        >
          <slot name="history" :item="item">
            <n-checkbox v-show="isBatchOperation" :value="item.id" />

            <div class="history-item__title">
              <n-ellipsis>{{ item.title }}</n-ellipsis>
            </div>

            <div class="history-item__more">
              <n-dropdown trigger="hover" :options="options" @select="handleSelect($event, item)">
                <n-icon :size="14"><EllipsisHorizontal /></n-icon>
              </n-dropdown>
            </div>
          </slot>
        </div>
      </n-checkbox-group>
    </template>

    <n-empty v-else description="暂无会话" />

    <n-modal v-model:show="showModal" title="编辑对话名称" preset="card" @esc="handleModalEsc">
      <div class="modal-content">
        <n-input v-model:value="updateConversation!.title" placeholder="请输入对话名称" :status="modalInputStatus" />
      </div>

      <template #footer>
        <n-flex justify="end">
          <n-button @click="handleCancel">取消</n-button>
          <n-button type="primary" @click="handleSubmit">保存</n-button>
        </n-flex>
      </template>
    </n-modal>
  </n-el>
</template>

<script setup lang="ts">
import { computed, h, ref } from "vue";
import { type Conversation } from "@/api/ai/index.ts";
import { ListSharp, ChatbubblesOutline, EllipsisHorizontal, CreateOutline, TrashOutline } from "@vicons/ionicons5";
import { NIcon, useThemeVars } from "naive-ui";
import { useAgent } from "@/store/modules/index.ts";

defineOptions({
  name: "ConversationHistory"
});

const themeVars = useThemeVars();
const agentStore = useAgent();

const isBatchOperation = ref(false);
const selectedIds = computed({
  get: () => agentStore.selections,
  set: (value: number[]) => {
    agentStore.updateSelections(value);
  }
});
const options = [
  {
    label: () => {
      return h(
        "div",
        {
          style: "display: flex; align-items: center;column-gap: 8px;"
        },
        [h(NIcon, { size: 14 }, { default: () => h(CreateOutline) }), h("span", { style: "margin-top: 3px;" }, "重命名")]
      );
    },
    key: "rename"
  },
  {
    label: () => {
      return h(
        "div",
        {
          style: "display: flex; align-items: center;column-gap: 8px;"
        },
        [h(NIcon, { size: 14, color: themeVars.value.errorColor }, { default: () => h(TrashOutline) }), h("span", { style: "margin-top: 3px;" }, "删除")]
      );
    },
    key: "delete"
  }
];

const handleBatchOperation = () => {
  isBatchOperation.value = !isBatchOperation.value;
};

const handleBatchDelete = () => {
  agentStore.deleteConversation({ ids: selectedIds.value });
};

const checkedAll = computed({
  get: () => selectedIds.value.length === agentStore.conversations.length,
  set: (value: boolean) => {
    selectedIds.value = value ? agentStore.conversations.map((item) => item.id) : [];
  },
});


const showModal = ref(false);
const modalInputStatus = computed(() => {
  return updateConversation.value && updateConversation.value?.title.trim() ? "" : "error";
});
const updateConversation = ref<Conversation>();
const handleSelect = (key: "delete" | "rename", item: Conversation) => {
  if (key === "rename") {
    showModal.value = true;
    updateConversation.value = item;
  } else {
    agentStore.deleteConversation({ ids: [item.id] });
  }
};

const handleCancel = () => {
  showModal.value = false;
  updateConversation.value = undefined;
};

const handleSubmit = () => {
  if (modalInputStatus.value === "error") return;

  agentStore.updateConversation({
    id: updateConversation.value!.id,
    title: updateConversation.value!.title.trim()
  }, (status) => {
      if (status) handleCancel();
  });
}

const handleModalEsc = () => {
  handleCancel();
};
</script>

<style scoped lang="scss">
.conversation-history {
  min-width: 200px;
  width: 260px;
  height: 100%;
  padding: 10px;
  border-right: 2px solid var(--border-color);
  overflow-y: auto;
  z-index: 10;
  background-color: var(--body-color);

  .conversation-history-controls {
    cursor: pointer;
    margin-bottom: 10px;
    padding: 0 10px;

    .n-icon :hover {
      color: var(--text-color-3);
    }
  }

  .history-item {
    display: flex;
    align-items: center;
    height: 40px;
    column-gap: 8px;
    cursor: pointer;
    border-radius: var(--border-radius);
    padding: 0 10px;
    margin-bottom: 5px;

    &:hover {
      background-color: color-mix(in oklch, var(--text-color-3) 20%, rgba(0, 0, 0, 0.005));
    }

    .history-item__title {
      flex: 1;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      margin-top: 2px;
      color: var(--text-color-2);
    }

    .history-item__more {
      display: flex;
      cursor: pointer;
      padding: 5px;
      border-radius: var(--border-radius);

      &:hover {
        background-color: color-mix(in oklch, var(--text-color-3) 20%, rgba(0, 0, 0, 0.005));
      }

      .n-icon {
        margin: auto;
      }
    }

    &.active-item {
      background-color: color-mix(in oklch, var(--primary-color) 20%, rgba(0, 0, 0, 0.005));

      .history-item__title {
        color: var(--text-color-2);
      }
    }
  }
}

@media screen and (max-width: 780px) {
  .conversation-history {
    position: absolute;
    top: 0;
    left: 0;
  }
}

.modal-content {
  width: 200px;
}
</style>
