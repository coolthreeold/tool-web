
<!--
 * @FileDescription: 偏好设置
-->
<template>
  <n-drawer v-model:show="show" :width="400" :auto-focus="false">
    <n-drawer-content :style="{ '--custom-active-color': thmeVars.primaryColor }" title="偏好设置" closable body-class="preference-setting-content">
      <n-tabs type="segment" animated>
        <n-tab-pane tab="外观" name="appearance"><Appearance /></n-tab-pane>
        <n-tab-pane tab="布局" name="layout"><LayoutSetting /></n-tab-pane>
      </n-tabs>
    </n-drawer-content>
  </n-drawer>
</template>

<script setup lang="ts">
import { computed } from "vue";
import LayoutSetting from "./components/layout.vue";
import Appearance from "./components/appearance.vue";
import { useThemeVars } from "naive-ui";

defineOptions({
  name: "PreferenceSetting",
});

interface Props {
  modelValue: boolean;
}

const props = withDefaults(defineProps<Props>(), {});
const emit = defineEmits(["update:modelValue"]);
const thmeVars = useThemeVars();
const show = computed({
  get: () => props.modelValue,
  set: (value) => emit("update:modelValue", value),
});
</script>

<style scoped lang="scss">
.theme-select {
  min-width: 100px !important;
  margin-bottom: 20px;
}

.menu-switch {
  margin-bottom: 20px;
}

:deep(.n-tabs-tab--active .n-tabs-tab__label) {
  color: var(--custom-active-color);
}
</style>
