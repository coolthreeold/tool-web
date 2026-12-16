import { computed, ref, type Ref, type ComputedRef } from "vue";
import { defineStore } from "pinia";
import { deepCloneDefaultPreference, preferenceStorage, ThemeMode } from "@/preference/index.ts";
import { lightTheme, darkTheme, useOsTheme } from "naive-ui";
import type { GlobalTheme, GlobalThemeOverrides } from "naive-ui";
import type { Preference, ThemeModeType, LanguageType } from "@/preference/index.ts";
import { setThemeOverrides, type ThemeModuleMapKey } from "@/theme/index.ts";

export type Theme = GlobalTheme;

export interface UsePreferenceState {
  preference: Ref<Preference>;
  isDark: ComputedRef<boolean>;
  themeMode: ComputedRef<ThemeModeType>;
  theme: ComputedRef<GlobalTheme>;
  interval: Ref<number | null>;
  themeOverrides: Ref<GlobalThemeOverrides | null>;
  initPreference: () => void;
  savePreference: () => void;
  updateApp: (payload: Partial<Preference["app"]>) => void;
  updateTheme: (payload: Partial<Preference["theme"]>) => void;
  updateHeader: (payload: Partial<Preference["header"]>) => void;
  updateSiderBar: (payload: Partial<Preference["siderBar"]>) => void;
  updateThemeOverrides: (key: ThemeModuleMapKey | null) => void;
  virificationCodeCountDown: () => void;
  resetPreference: () => void;
  reset: () => void;
  clear: () => void;
  updateLanguage: (language: LanguageType) => void;
}

export const usePreference = defineStore("preference", (): UsePreferenceState => {
  const preference = ref<Preference>({} as Preference);
  const osTheme = useOsTheme();

  const isDark = computed((): boolean => {
    return preference.value.theme.themeMode === ThemeMode.dark;
  });

  // 主题模式 light | dark
  const themeMode = computed((): ThemeModeType => {
    if (preference.value.theme.themeFollowSystem) {
      return osTheme.value ?? ThemeMode.light;
    }

    return preference.value.theme.themeMode ?? ThemeMode.light;
  });

  const theme = computed((): GlobalTheme => {
    return isDark.value ? darkTheme : lightTheme;
  });

  // 初始化偏好设置
  const initPreference = () => {
    preference.value = preferenceStorage.get();
    if (preference.value.theme.themeMode === null || preference.value.theme.themeFollowSystem) {
      preference.value.theme.themeMode = osTheme.value || ThemeMode.light;
    }

    updateThemeOverrides();
  };

  // 持久化偏好设置
  const savePreference = () => {
    preferenceStorage.save(preference.value!);
  };

  const resetPreference = () => {
    preference.value = deepCloneDefaultPreference();
    themeOverrides.value = null;
    interval.value = null;
    savePreference();
  };

  // 重置
  const reset = () => {
    preference.value = deepCloneDefaultPreference();
    preference.value.theme.themeMode = osTheme.value || ThemeMode.light;
    preferenceStorage.save(preference.value!);
    updateThemeOverrides();
  };

  const clear = () => {
    interval.value = null;
  };

  // =================== 模块 path =========================
  // app 模块
  const updateApp = (payload: Partial<Preference["app"]>) => {
    Object.assign(preference.value.app ?? {}, payload);
    savePreference();
  };

  // 主题模块
  const updateTheme = (payload: Partial<Preference["theme"]>) => {
    Object.assign(preference.value.theme ?? {}, payload);
    savePreference();
  };

  // 侧边栏模块
  const updateSiderBar = (payload: Partial<Preference["siderBar"]>) => {
    Object.assign(preference.value.siderBar ?? {}, payload);
    savePreference();
  };

  // 导航栏模块
  const updateHeader = (payload: Partial<Preference["header"]>) => {
    Object.assign(preference.value.header ?? {}, payload);
    savePreference();
  };

  const updateLanguage = (language: LanguageType) => {
    preference.value.language.language = language;
    savePreference();
  };

  // =================== 自定义主题配置 =========================
  /**
   * js 文件下使用这个做类型提示
   * @type import('naive-ui').GlobalThemeOverrides
   */
  const themeOverrides = ref<GlobalThemeOverrides | null>(null);
  const updateThemeOverrides = (key: ThemeModuleMapKey | null = null) => {
    if (key === null) {
      themeOverrides.value = null;
      return;
    }

    themeOverrides.value = setThemeOverrides(key, themeMode.value);
  };

  // =================== 倒计时 =========================
  const interval = ref<number | null>(null);
  const virificationCodeCountDown = () => {
    if (interval.value) return;
    if (preference.value.app.virificationCodeTime === 0) preference.value!.app.virificationCodeTime = Date.now();
    preferenceStorage.save(preference.value!);

    interval.value = setInterval(() => {
      const seconds = 60 - (Date.now() - preference.value!.app.virificationCodeTime) / 1000;
      preference.value!.app.virificationSeconds = Number(seconds.toFixed(0));
      if (preference.value!.app.virificationSeconds <= 0 && interval.value) {
        clearInterval(interval.value);
        interval.value = null;
        preference.value!.app.virificationCodeTime = 0;
        preference.value!.app.virificationSeconds = 0;
      }
      preferenceStorage.save(preference.value!);
    }, 1000);
  };

  return {
    preference,
    theme,
    isDark,
    themeMode,
    themeOverrides,
    interval,
    updateThemeOverrides,
    virificationCodeCountDown,
    updateLanguage,
    updateApp,
    updateTheme,
    updateHeader,
    updateSiderBar,
    resetPreference,
    initPreference,
    savePreference,
    reset,
    clear
  };
});
