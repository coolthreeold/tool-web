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
import { usePreference } from "@/store/modules/usePreference.ts";
import type { LanguageType } from "@/preference/index.ts";

defineOptions({
  name: "SwitchLanguage"
});

interface Option {
  label: string;
  key: LanguageType;
}

const props = defineProps({
  size: {
    type: Number,
    default: 16
  }
});

const options = ref<Option[]>([
  {
    label: "中文",
    key: "zh-CN"
  },
  {
    label: "英文",
    key: "en-US"
  }
]);

const preferenceStore = usePreference();
const handleSelect = (value: LanguageType) => {
  preferenceStore.updateLanguage(value);
};
</script>

<style scoped lang="scss">
.n-icon:hover {
  scale: 1.2;
  cursor: pointer;
}
</style>
