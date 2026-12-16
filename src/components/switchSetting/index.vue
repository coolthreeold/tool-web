<!--
 * @FileDescription: 切换设置
-->
<template>
  <div :style="styleComputed" class="switch-setting">
    <SwitchColor />
    <SwitchLanguage />
    <SwitchTheme />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import SwitchColor from "./switchColor.vue";
import SwitchLanguage from "./switchLanguage.vue";
import SwitchTheme from "./switchTheme.vue";
import { usePreference } from "@/store/modules/usePreference.ts";

defineOptions({
  name: "SwitchSetting"
});

const preferenceStore = usePreference();

const styleComputed = computed(() => ({
  background: preferenceStore.theme?.common?.borderColor
}));
</script>

<style scoped lang="scss">
.switch-setting {
  position: fixed;
  right: 20px;
  top: 20px;
  padding: 10px 20px;
  border-radius: 30px;
  display: flex;
  column-gap: 12px;
  z-index: 20;

  &:hover {
    // filter: brightness(0.9);
    cursor: pointer;
  }

  :deep(.n-icon):hover {
    scale: 1.2;
    cursor: pointer;
  }
}
</style>
