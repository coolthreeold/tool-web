<!--
 * @FileDescription: 布局设置
-->
<template>
  <div class="layout">
    <div
      v-for="layout in layoutList"
      :key="layout.type"
      :class="{ 'active-item': preferenceStore.preference.app.layout === layout.type }"
      class="layout-svg"
      @click="handleLayout(layout.type)"
    >
      <component :is="layout.svg" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { markRaw } from "vue";
// 常规
import VerticalSvg from "@/assets/svg/layout/vertical.svg";
// 水平
import HorizontalSvg from "@/assets/svg/layout/horizontal.svg";
// 侧边栏
import SiderSvg from "@/assets/svg/layout/sider.svg";
// 混合
import MixtureSvg from "@/assets/svg/layout/mixture.svg";
import { LayoutMode, SiderBarMode, type LayoutModeType } from "@/preference/index.ts";
import { usePreference } from "@/store/modules/usePreference.ts";

defineOptions({
  name: "Layout",
});

const preferenceStore = usePreference();
const layoutList = markRaw([
  {
    name: "垂直",
    type: LayoutMode.vertical,
    svg: VerticalSvg,
  },
  {
    name: "水平",
    type: LayoutMode.horizontal,
    svg: HorizontalSvg,
  },
  {
    name: "侧边栏",
    type: LayoutMode.sider,
    svg: SiderSvg,
  },
  {
    name: "混合",
    type: LayoutMode.mixture,
    svg: MixtureSvg,
  },
]);

const handleLayout = (type: LayoutModeType) => {
  preferenceStore.updateApp({ layout: type });
  if (type === LayoutMode.mixture) {
    preferenceStore.updateSiderBar({ mode: SiderBarMode["double-column"] });
  } else {
    preferenceStore.updateSiderBar({ mode: SiderBarMode.normal });
  }
}
</script>

<style scoped lang="scss">
.layout {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  justify-content: space-between;

  .layout-svg {
    padding: 5px;
    width: 100px;
    // height: 70px;
    border: 1px solid var(--n-color-segment);
    overflow: hidden;
    border-radius: var(--n-border-radius);
    cursor: pointer;

    &:hover {
      border-color: var(--n-bar-color);
    }
  }

  .active-item {
    border: 1px solid var(--n-bar-color);
  }
}
</style>
