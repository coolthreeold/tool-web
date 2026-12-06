<template>
  <n-config-provider :theme="preferenceStore.theme" :theme-overrides="preferenceStore.themeOverrides">
    <n-global-style />
    <n-message-provider>
      <RouterView />
    </n-message-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import { RouterView } from "vue-router";
import { useOsTheme } from "naive-ui";
import { usePreference } from "@/store/modules/usePreference.ts";
import { ThemeMode } from "@/preference/index.ts";

defineOptions({
  name: "App"
});

const osTheme = useOsTheme();
const preferenceStore = usePreference();
preferenceStore.init();

if (preferenceStore.preference.theme.themeMode === null) {
  preferenceStore.preference.theme.themeMode = osTheme.value === ThemeMode.dark  ? ThemeMode.dark : ThemeMode.light;
  preferenceStore.updateTheme();
}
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
