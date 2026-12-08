export interface ThemeModuleConfig {
  color: string;
  baseColor: string;
  // 主题色
  primary: ColorVariants;
  // 警告色
  warning: ColorVariants;
  // 成功色
  success: ColorVariants;
  // 错误色
  error: ColorVariants;
}

// 颜色配置类型 => 主题色 | 警告色 | 成功色 | 错误色 配置类型
export interface ColorVariants {
  color: string;
  colorHover: string;
  colorPressed: string;
  colorSuppl: string;
}

export const ThemeModuleMaps = {
  // 科技蓝
  "light-blue": "light-blue",
  // 落日橙
  "light-orange": "light-orange",
  // 玫品红
  "light-pink": "light-pink",
  // 紫罗兰
  "light-purple": "light-purple",
  // 极光青
  "light-cyan": "light-cyan",
  // 暮光紫
  "light-twilight-purple": "light-twilight-purple",
} as const;

export type ThemeModuleMapKey = keyof typeof ThemeModuleMaps;

export interface ThemeModule {
  name: string;
  key: ThemeModuleMapKey;
  light: ThemeModuleConfig;
  dark: ThemeModuleConfig;
};