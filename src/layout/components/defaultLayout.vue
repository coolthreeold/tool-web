<!--
 * @FileDescription: 默认布局
-->
<template>
  <NLayout has-sider>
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
.n-layout {
  height: 100%;
}
</style>
