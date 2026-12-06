import type { Preference } from "./types.ts";
import { deepClone } from "@/utils/Common.ts";

export const defaultPreference: Preference = {
  // 系统偏好配置
  app: {
    version: "",
    layout: "normal",
    virificationCodeTime: 0,
    virificationSeconds: 0,
  },
  // 语言配置
  language: {
    language: "zh-CN"
  },
  // 主题配置
  theme: {
    name: "",
    key: null,
    themeMode: null,
  },
  // logo 配置
  logo: {
    show: true,
    showText: true
  },
  // 面包屑导航
  breadcrumb: {
    show: true,
    showIcon: true
  },
  // 侧边栏配置
  siderBar: {
    show: true,
    mode: "normal"
  },
  // 头部配置
  header: {
    show: true,
    showMenu: true,
    showCollapse: true,
    showSetting: true,
    showLanguage: true,
    showSearch: true
  },
  // 页脚配置
  footer: {
    show: true,
    height: 60
  }
};

export const deepCloneDefaultPreference = () => deepClone<Preference>(defaultPreference);