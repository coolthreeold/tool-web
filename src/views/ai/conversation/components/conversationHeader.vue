<!--
 * @FileDescription: 该文件的描述信息
-->
<template>
  <div class="conversation-header">
    <n-icon :size="20" @click="emit('update:modelValue', !props.modelValue)"><ListCircle /></n-icon>

    <div class="conversation-header__title">
      {{ props.conversation?.title || "新对话" }}
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Conversation } from "@/api/ai";
import { ListCircle } from "@vicons/ionicons5";

defineOptions({
  name: "ConversationHeader"
});

interface Props {
  modelValue: boolean;
  conversation?: Conversation;
}

const props = withDefaults(defineProps<Props>(), {
  conversation: undefined
});

const emit = defineEmits(["update:modelValue"]);
</script>

<style scoped lang="scss">
.conversation-header {
  display: none;
  align-items: center;
  height: 40px;

  .conversation-header__title {
    text-align: center;
    width: 200px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin: auto;
  }
}

@media screen and (max-width: 780px) {
  .conversation-header {
    display: flex;
  }
}
</style>
