<!--
 * @FileDescription: 切换语言
-->
<template>
  <n-dropdown trigger="click" :options="options" @select="handleSelect">
    <n-icon :size="props.size"><Language /></n-icon>
  </n-dropdown>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { Language } from "@vicons/ionicons5";

defineOptions({
  name: "SwitchLanguage"
});

const props = defineProps({
  size: {
    type: Number,
    default: 16,
  },
});

const options = ref([
  {
    label: "中文",
    value: "zh-CN"
  },
  {
    label: "英文",
    value: "en-US"
  }
]);

const handleSelect = (value: string) => {
  console.log("handleSelect", value);
};
</script>

<style scoped lang="scss">
.n-icon:hover {
  scale: 1.2;
  cursor: pointer;
}
</style>
