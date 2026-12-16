<template>
  <n-config-provider
    :locale="local.local"
    :date-locale="local.dateLocal"
    :theme="preferenceStore.theme"
    :theme-overrides="preferenceStore.themeOverrides"
    :component-options="componentOptions"
    :preflight-style-disabled="true"
    :inline-theme-disabled="true"
  >
    <n-message-provider>
      <n-notification-provider>
        <n-modal-provider>
          <n-global-style />
          <RouterView />
        </n-modal-provider>
      </n-notification-provider>
    </n-message-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import { RouterView } from "vue-router";
import { usePreference } from "@/store/modules/usePreference.ts";
import { setComponentOptions } from "@/theme/index.ts";
import { zhCN, dateZhCN, enUS, dateEnUS } from "naive-ui";
import { computed } from "vue";

defineOptions({
  name: "App"
});

const language = {
  "zh-CN": {
    local: zhCN,
    dateLocal: dateZhCN,
  },
  "en-US": {
    local: enUS,
    dateLocal: dateEnUS,
  }
};

const preferenceStore = usePreference();
preferenceStore.initPreference();

const componentOptions = setComponentOptions("small");

const local = computed(() => {
  return language[preferenceStore.preference.language.language] || language["zh-CN"] ;
});
</script>

<style scoped lang="scss">
.n-config-provider {
  height: 100%;
}
</style>

<style lang="scss">
#app,
body {
  height: 100vh;
  width: 100vw;
}
</style>
