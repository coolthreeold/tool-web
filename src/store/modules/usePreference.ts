import { defineStore } from "pinia";
import { deepCloneDefaultPreference, preferenceStorage, ThemeMode } from "@/preference/index.ts";
import { lightTheme, darkTheme, useOsTheme } from "naive-ui";
import type { GlobalTheme, GlobalThemeOverrides } from "naive-ui";
import type { Preference, ThemeModeType } from "@/preference/index.ts";
import { setThemeOverrides, type ThemeModuleMapKey } from "@/theme/index.ts";

export type Theme = GlobalTheme;

export interface UsePreferenceState {
  preference: Preference;
  // theme: GlobalTheme | null;
  themeOverrides: GlobalThemeOverrides | null;
  interval: number | null;
}

const osTheme = useOsTheme();

export const usePreference = defineStore("preference", {
  state: (): UsePreferenceState => ({
    preference: {} as Preference,
    // theme: null,
    /**
   * js 文件下使用这个做类型提示
   * @type import('naive-ui').GlobalThemeOverrides
   */
    themeOverrides: null,
    interval: null,
  }),
  getters: {
    theme(): GlobalTheme {
      return this.preference?.theme.themeMode === ThemeMode.dark ? darkTheme : lightTheme;
    },
    isDark(): boolean {
      return this.preference?.theme.themeMode === ThemeMode.dark;
    },
    themeMode(): ThemeModeType {
      return (this.preference?.theme.themeMode ?? osTheme.value) || ThemeMode.light;
    }
  },
  actions: {
    init() {
      this.preference = preferenceStorage.get();
      this.updateTheme();
      this.setThemeOverrides(this.preference.theme.key);
    },
    save() {
      preferenceStorage.save(this.preference!);
    },
    reset() {
      this.preference = deepCloneDefaultPreference();
      preferenceStorage.save(this.preference);
    },
    updateTheme() {
      this.save();
      // 合并 themeOverrides
      this.setThemeOverrides(this.preference.theme.key);
    },
    // 验证码倒计时
    virificationCodeCountDown() {
      if (this.interval) return;
      if (this.preference?.app.virificationCodeTime === 0) this.preference!.app.virificationCodeTime = Date.now();
      preferenceStorage.save(this.preference);

      this.interval = setInterval(() => {
        const seconds = 60 - (Date.now() - this.preference!.app.virificationCodeTime) / 1000;
        this.preference!.app.virificationSeconds = Number(seconds.toFixed(0));
        if (this.preference!.app.virificationSeconds <= 0 && this.interval) {
          clearInterval(this.interval);
          this.interval = null;
          this.preference!.app.virificationCodeTime = 0;
          this.preference!.app.virificationSeconds = 0;
        }
        preferenceStorage.save(this.preference);
      }, 1000);
    },
    // 设置 naive-ui themeOverrides
    setThemeOverrides(key: ThemeModuleMapKey | null = null) {
      if (key === null) {
        this.themeOverrides = null;
        return;
      }

      this.themeOverrides = setThemeOverrides(key, this.themeMode);
    },
  },
});