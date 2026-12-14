import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import { useSetupPinia } from "./store/index.ts";
// 通用字体
import "vfonts/Lato.css";
// 等宽字体
import "vfonts/FiraCode.css";
// 初始化 css 样式
import "./assets/css/reset.css";
// 移除全局loading
import { injectGlobalLoading } from "./plugins/loading.ts";
import { preferenceStorage } from "./preference/index.ts";

import "github-markdown-css/github-markdown.css";
import "github-markdown-css/github-markdown-light.css";
import "github-markdown-css/github-markdown-dark.css";

export const bootstrap = async () => {
  // 初始化未完成时加载自定义loading
  preferenceStorage.initPreference();
  await injectGlobalLoading();
  const app = createApp(App);

  // 初始化 pinia
  useSetupPinia(app);
  // 初始化路由
  app.use(router);
  await router.isReady();
  app.mount("#app");
};
