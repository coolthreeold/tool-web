<template>
  <NLayout has-sider class="layout">
    <NLayoutSider />

    <NLayout>
      <NLayoutHeader />
      <NLayoutContent />
      <NLayoutFooter />
    </NLayout>
  </NLayout>
</template>

<script setup lang="ts">
import { NLayout, NLayoutSider, NLayoutHeader, NLayoutContent, NLayoutFooter } from "naive-ui";

defineOptions({
  name: "Layout"
});
</script>

<style scoped lang="scss">
.layout {
  height: 100%;
}
</style>
