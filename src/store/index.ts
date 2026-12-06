import type { App } from "vue";
import { createPinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";

const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

export const useSetupPinia = (vue: App<Element>) => {
  vue.use(pinia);
};

export default { pinia };
