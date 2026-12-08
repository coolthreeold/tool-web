<template>
  <n-config-provider :theme="preferenceStore.theme" :theme-overrides="preferenceStore.themeOverrides">
    <n-global-style />
    <n-message-provider>
      <n-notification-provider>
        <RouterView />
      </n-notification-provider>
    </n-message-provider>
  </n-config-provider>
</template>

<script setup lang="ts">
import { RouterView } from "vue-router";
import { usePreference } from "@/store/modules/usePreference.ts";

defineOptions({
  name: "App"
});

const preferenceStore = usePreference();
preferenceStore.initPreference();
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
