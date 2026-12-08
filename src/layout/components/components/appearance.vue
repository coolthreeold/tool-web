
<!--
 * @FileDescription: 偏好设置 => 外观设置
-->
<template>
  <div class="appearance">
      <n-space justify="space-around" class="appearance-select">
        <n-button :class="lightActive" @click="handleTheme(ThemeMode.light)">
          <n-icon :size="20"><Sunny /></n-icon>
        </n-button>
        <n-button :class="darkActive" @click="handleTheme(ThemeMode.dark)">
          <n-icon :size="20"><Moon /></n-icon>
        </n-button>
        <n-button :class="systemActive" @click="handleFollowSystem">
          <n-icon :size="20"><CashOutline /></n-icon>
        </n-button>
      </n-space>

      <n-space justify="space-between" align="center" class="appearance-menu-switch">
        <label>菜单栏深色</label>

        <n-switch v-model:value="menuIsDark" />
      </n-space>

      <h3 class="appearance__title">内置主题</h3>

      <n-space justify="space-around" wrap class="appearance-themes">
        <div v-for="customThemeItem in customThemes" :key="customThemeItem.key" class="appearance-themes-item">
          <n-button
            :class="{ 'active-theme': customThemeItem.key === preferenceStore.preference.theme.key }"
            @click="handleCustomTheme(customThemeItem)"
          >
            <div :style="{ background: customThemeItem[preferenceStore.preference.theme.themeMode!].color }" class="appearance-themes-item__color" />
          </n-button>

          <div class="appearance-themes-item__label">{{ customThemeItem.name }}</div>
        </div>
      </n-space>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { Moon, Sunny, CashOutline } from "@vicons/ionicons5";
import { ThemeMode, type ThemeModeType } from "@/preference/index.ts";
import { useOsTheme } from "naive-ui";
import { usePreference } from "@/store/modules/usePreference.ts";
import { themeMaps, type ThemeModule } from "@/theme/index.ts";

defineOptions({
  name: "Appearance",
});
const preferenceStore = usePreference();

const lightActive = computed(() => {
  return {
    "active-theme": preferenceStore.preference.theme.themeMode === ThemeMode.light && preferenceStore.preference.theme.themeFollowSystem === false,
  };
});

const darkActive = computed(() => {
  return {
    "active-theme": preferenceStore.preference.theme.themeMode === ThemeMode.dark && preferenceStore.preference.theme.themeFollowSystem === false,
  };
});

const systemActive = computed(() => {
  return {
    "active-theme": preferenceStore.preference.theme.themeFollowSystem,
  };
});

const menuIsDark = computed({
  get: () => preferenceStore.preference.siderBar.isDark,
  set: (value) => {
    preferenceStore.updateSiderBar({ isDark: value });
  }
});

const handleTheme = (themeMode: ThemeModeType) => {
  preferenceStore.updateTheme({ themeMode, themeFollowSystem: false });
}

const osTheme = useOsTheme();
const handleFollowSystem = () => {
  preferenceStore.updateTheme({ themeMode: osTheme.value === ThemeMode.dark ? ThemeMode.dark : ThemeMode.light, themeFollowSystem: true });
}

const customThemes = computed(() => {
  return Object.values(themeMaps);
});

const handleCustomTheme = (customTheme: ThemeModule) => {
  preferenceStore.updateTheme({ key: customTheme.key });
  preferenceStore.updateThemeOverrides(customTheme.key);
}
</script>

<style scoped lang="scss">
.appearance {
  .appearance-select {
    margin-bottom: 20px;

    .n-button {
      padding: 20px 40px;
      width: 100px;
    }
  }

  .appearance-menu-switch {
    margin-bottom: 20px;
  }

  .appearance__title {
    margin-bottom: 12px;
  }

  .appearance-themes {
    margin-bottom: 20px;

    .appearance-themes-item {

      .n-button {
        padding: 20px 40px;
        margin-bottom: 5px;

        .appearance-themes-item__color {
          height: 20px;
          width: 20px;
          border-radius: 5px;
        }
      }

      .appearance-themes-item__label {
        text-align: center;
      }
    }
  }

  .active-theme  {
    color: var(--n-text-color-hover);

    :deep(.n-button__state-border) {
      border-color: var(--n-text-color-hover);
    }
  }
}
</style>
