export interface Preference {
  // 主题
  theme: "light" | "dark";
  // 语言
  language: "zh-CN" | "en-US";
  // 布局模式 垂直 | 双列
  layout: "vertical" | "double-column";
  // 字体大小
  fontSize: number;
}

export const preferece: Preference = {
  theme: "light",
  language: "zh-CN",
  layout: "vertical",
  fontSize: 14
};
