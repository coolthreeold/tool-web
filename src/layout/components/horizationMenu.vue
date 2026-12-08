<!--
 * @FileDescription: 水平菜单
-->
<template>
  <n-menu
    :options="menus"
    mode="horizontal"
    :icon-size="16"
    :responsive="true"
    :render-label="renderLabel"
    key-field="key"
  />
</template>

<script setup lang="ts">
import { useMenu } from "@/hooks/useMenu.ts";

defineOptions({
  name: "HorizationMenu",
});

const { menus, renderLabel } = useMenu();
</script>

<style scoped lang="scss">

@media screen and (max-width: 768px) {
  .n-menu {
    flex: 0;
    min-width: 60px;
    max-width: 60px;
  }
}

:deep(.n-menu-item:hover .n-menu-item-content__icon) {
  transform: scale(1.2);
}

:deep(.n-menu-item-content__icon) {
  display: inline-block;
  transition: transform 0.2s ease;
  transform-origin: center;
}
</style>
