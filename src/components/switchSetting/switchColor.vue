<!--
 * @FileDescription: 主题色切换
-->
<template>
  <div class="switch-color">
    <!-- 颜色列表：默认在图标左侧，从右往左滑入 -->
    <div class="switch-color-wrap">
      <div class="switch-color-list">
        <div
          v-for="item in switchList"
          :key="item.color"
          :style="{ background: item.color }"
          class="switch-color-item"
          @click="handleChange(item)"
        >
          <n-icon :size="14" :class="{ active: activeKey === item.key }" :color="textColor">
            <Checkmark v-if="activeKey === item.key" />
          </n-icon>
        </div>
      </div>
    </div>

    <!-- 调色板触发图标 -->
    <n-icon :color="color" :size="props.size" style="overflow: hidden;" class="switch-color-icon">
      <ColorPaletteOutline />
    </n-icon>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { lightTheme, darkTheme } from "naive-ui";
import { ColorPaletteOutline, Checkmark } from "@vicons/ionicons5";
import { usePreference } from "@/store/modules/usePreference";
import { ThemeMode } from "@/preference/index.ts";
import { themeMaps, type ThemeModuleMapKey } from "@/theme/index.ts";
import type { ThemeModeType } from "@/preference/index.ts";

defineOptions({
  name: "SwitchColor"
});

interface SwitchItem {
  label: string;
  name: string;
  key: ThemeModuleMapKey | null;
  color: string;
}

const props = defineProps({
  size: {
    type: Number,
    default: 16,
  },
});

const preference = usePreference();

const themeMode = computed(() => {
  return preference.themeMode as ThemeModeType;
});

const primaryColor = computed(() => {
  if (preference.themeMode === ThemeMode.dark) {
    return darkTheme.common.primaryColor;
  }

  return lightTheme.common?.primaryColor;
});

const color = computed(() => {
  if (preference.themeOverrides?.common?.primaryColor) {
    return preference.themeOverrides?.common?.primaryColor;
  }

  return primaryColor.value;
});

const activeKey = computed(() => {
  return preference.preference.theme.key;
});

const textColor = computed(() => {
  if (themeMode.value === ThemeMode.dark) {
    return lightTheme.common?.textColor1;
  }

  return darkTheme.common?.textColor1;
});

const switchList = computed(() => {
  return [
    {
      label: "默认",
      name: "",
      key: null,
      color: primaryColor.value,
    },
    ...Object.values(themeMaps).map(item => ({ label: item.name, name: item.name, key: item.key, color: item[themeMode.value].color })) as SwitchItem[],
  ];
});

const handleChange = (item: SwitchItem) => {
  preference.preference.theme.name = item.name;
  preference.preference.theme.key = item.key as ThemeModuleMapKey;
  preference.preference.theme.themeMode = themeMode.value;
  preference.setThemeOverrides(item.key as ThemeModuleMapKey);
  preference.save();
};
</script>

<style scoped lang="scss">
.switch-color {
  --switch-color-width: 0;
  display: inline-flex;
  align-items: center;
  cursor: pointer;

  .switch-color-wrap {
    position: relative;
    width: var(--switch-color-width);
    height: 100%;
    overflow: hidden;
    transition: width 0.5s ease; // 宽度过渡，核心
  }

  .switch-color-list {
    position: absolute;
    left: 0;
    top: 0;
    height: 100%;
    display: flex;
    gap: 6px;
    margin-right: 12px;
    border-radius: 8px;
    white-space: nowrap;
  }

  .switch-color-item {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover {
      transform: scale(1.05);
    }
  }
}

/* 正确：hover 父容器，修改变量 */
.switch-color:hover {
  --switch-color-width: 140px;
}
</style>
