// 布局类型 常规 | 水平 | 侧边 | 混合
import { type ThemeModuleMapKey } from "@/theme/index.ts";

export const LayoutMode = {
  // 常规
  vertical: "vertical",
  // 水平  header 菜单时显示
  horizontal: "horizontal",
  // 侧边
  sider: "sider",
  // 混合
  mixture: "mixture"
} as const;

// 主题类型 暗黑 | 浅色
export const ThemeMode = {
  dark: "dark",
  light: "light"
} as const;

// 侧边栏类型 常规 | 图标 | 双列
export const SiderBarMode = {
  normal: "normal",
  "double-column": "double-column"
} as const;

export type LayoutModeType = keyof typeof LayoutMode;
export type ThemeModeType = keyof typeof ThemeMode;
export type SiderBarModeType = keyof typeof SiderBarMode;
export type LanguageType = "zh-CN" | "en-US";

// 系统偏好配置类型
export interface PreferenceApp {
  // 版本号
  version: string;
  // 令牌
  token: string;
  // 布局类型
  layout: LayoutModeType;
  // 点击计时时间
  virificationCodeTime: number;
  // 即使时间s
  virificationSeconds: number;
}

// 语言配置类型
export interface PreferenceLanguage {
  // 语言
  language: LanguageType;
}

// 主题配置类型
export interface PreferenceTheme {
  // 主题类型
  themeMode: ThemeModeType | null;
  // 跟随系统
  themeFollowSystem: boolean;
  // 主题名称
  name: string;
  // 主题 key
  key: ThemeModuleMapKey | null;
}

// logo 配置类型
export interface PreferenceLogo {
  // 是否显示 logo
  show: boolean;
  // 是否显示 logo 文字
  showText: boolean;
}

// 面包屑导航
export interface PreferenceBreadcrumb {
  // 是否显示面包屑导航
  show: boolean;
  // 是否显示面包屑图标
  showIcon: boolean;
}

// 侧边栏配置
export interface PreferenceSiderBar {
  // 是否显示侧边栏
  show: boolean;
  // 是否显示图标
  mode: SiderBarModeType;
  // 是否折叠
  collapsed: boolean;
  // 是否暗黑
  isDark: boolean;
}

// header 配置类型
export interface PreferenceHeader {
  // 是否显示 header
  show: boolean;
  // 是否显示 header 菜单
  showMenu: boolean;
  // 是否显示 collapse 图标
  showCollapse: boolean;
  // 是否显示 header 设置图标
  showSetting: boolean;
  // 是否显示 header 语言图标
  showLanguage: boolean;
  // 是否显示搜索图标
  showSearch: boolean;
}

// footer 配置类型
// export interface PreferenceFooter {
//   // 是否显示 footer
//   show: boolean;
//   // 高度
//   height: number;
// }

export interface Preference {
  app: PreferenceApp;
  language: PreferenceLanguage;
  theme: PreferenceTheme;
  logo: PreferenceLogo;
  breadcrumb: PreferenceBreadcrumb;
  header: PreferenceHeader;
  siderBar: PreferenceSiderBar;
  // footer: PreferenceFooter;
}

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export type PreferencePatch = DeepPartial<Preference>;
