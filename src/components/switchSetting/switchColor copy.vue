<!--
 * @FileDescription: 主题色切换
-->
<template>
  <div class="switch-color">
    <!-- 颜色列表：默认在图标左侧，从右往左滑入 -->
    <transition name="slide-expand">
      <div v-if="showList" class="switch-color-list">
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
    </transition>

    <!-- 调色板触发图标 -->
    <n-icon :color="color" :size="props.size" @mouseenter="handleMouseEnter" @mouseleave="handleMouseEnter">
      <ColorPaletteOutline />
    </n-icon>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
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

const showList = ref(false);
const handleMouseEnter = () => {
  showList.value = !showList.value;
}
</script>

<style scoped lang="scss">
.switch-color {
  position: relative;
  display: inline-flex;
  align-items: center;
  cursor: pointer;

  .switch-color-list {
    display: flex;
    gap: 6px;
    margin-right: 12px;
    border-radius: 8px;
    white-space: nowrap;
    transform-origin: right center; // 关键点：以右侧为基点伸缩

    .switch-color-item {
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;

      &:hover {
        transform: scale(1.1);
      }
    }
  }
}

.slide-expand-enter-from {
  opacity: 0;
  transform: scaleX(0);
}

.slide-expand-enter-active {
  transition: all 0.5s ease;
}

.slide-expand-enter-to {
  opacity: 1;
  transform: scaleX(1);
}

.slide-expand-leave-from {
  opacity: 1;
  transform: scaleX(1);
}

.slide-expand-leave-active {
  transition: all 0.5s ease;
}

.slide-expand-leave-to {
  opacity: 0;
  transform: scaleX(0);
}
</style>
