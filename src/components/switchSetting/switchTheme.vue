<!--
 * @FileDescription: 切换主题
-->
<template>
  <n-icon :size="props.size" @click="handleThemeClick">
    <Sunny v-if="isSun" />
    <Moon v-else />
  </n-icon>
</template>

<script setup lang="ts">
import { Sunny, Moon } from "@vicons/ionicons5";
import { toggleTheme } from "@/utils/Theme.ts";
import { throttle } from "lodash";
import { usePreference } from "@/store/modules/usePreference.ts";
import { ThemeMode } from "@/preference/index.ts";
import { computed } from "vue";

defineOptions({
  name: "SwitchTheme"
});

const props = defineProps({
  size: {
    type: Number,
    default: 16,
  },
});

const preferenceStore = usePreference();
const isSun = computed(() => {
  return preferenceStore.preference.theme.themeMode === ThemeMode.light;
});

const handleThemeClick = throttle((e) => {
  toggleTheme(e);
  preferenceStore.preference.theme.themeMode = isSun.value ? ThemeMode.dark : ThemeMode.light;
  preferenceStore.updateTheme();
}, 300);
</script>

<style scoped lang="scss">
.n-icon:hover {
  scale: 1.2;
  cursor: pointer;
}
</style>
