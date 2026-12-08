<!--
 * @FileDescription: 布局容器
-->
<template>
  <n-layout bordered :has-sider="isOuterHasSider" class="layout-container">
    <component :is="dynamicLayout.outerHeader" @setting="preferenceSettingVisible = true" />
    <component :is="dynamicLayout.outerMenu" />

    <n-layout :has-sider="isInnerHasSider" class="innter-layout">
      <component :is="dynamicLayout.innerHeader" @setting="preferenceSettingVisible = true" />
      <component :is="dynamicLayout.innerMenu" />

      <n-layout>
        <n-layout-content bordered>
          <div class="innter-layout-content">
            <router-view />
          </div>
        </n-layout-content>

        <FooterContainer />
      </n-layout>
    </n-layout>

    <PreferenceSetting v-model="preferenceSettingVisible" />
  </n-layout>
</template>

<script setup lang="ts">
import { ref, computed, toRefs } from "vue";
import MenuContainer from "./components/menuContainer.vue";
import HeaderContainer from "./components/headerContainer.vue";
import FooterContainer from "./components/footerContainer.vue";
import PreferenceSetting from "./components/preferenceSetting.vue";
import { usePreference } from "@/store/modules/usePreference.ts";
import { LayoutMode } from "@/preference/index.ts";

defineOptions({
  name: "LayoutContainer",
});

const preferenceStore = usePreference();
const { preference } = toRefs(preferenceStore);

// 布局为 vertical 或 mixture 时为外部菜单
const isOuterHasSider = computed(() => {
  return preference.value.app.layout === LayoutMode.vertical || preference.value.app.layout === LayoutMode.mixture;
});

const isInnerHasSider = computed(() => {
  return preference.value.app.layout === LayoutMode.sider;
});

const dynamicLayout = computed(() => {
  if (preference.value.app.layout === LayoutMode.horizontal) {
    return {
      outerHeader: HeaderContainer,
      outerMenu: null,
      innerMenu: null,
      innerHeader: null,
    }
  } else if (preference.value.app.layout === LayoutMode.sider) {
    return {
      outerHeader: HeaderContainer,
      outerMenu: null,
      innerMenu: MenuContainer,
      innerHeader: null,
    };
  } else if (preference.value.app.layout === LayoutMode.mixture) {
    return {
      outerHeader: null,
      outerMenu: MenuContainer,
      innerMenu: null,
      innerHeader: HeaderContainer,
    }
  }

  return {
    outerHeader: null,
    outerMenu: MenuContainer,
    innerMenu: null,
    innerHeader: HeaderContainer,
  }
});

// const dynamicInnerStyle = computed(() => {
//   return {
//     width: "calc(100% - 30px)",
//     height: "calc(100vh - 120px)",
//   };
// });

const preferenceSettingVisible = ref(false);
</script>

<style scoped lang="scss">
.layout-container {
  height: 100vh;
  width: 100vw;

  .innter-layout {
    :deep(.n-layout-scroll-container) {
      flex-wrap: wrap !important;
    }

    .n-layout-content {
      padding: 15px 0;
      // width: calc(100% - 30px);
      height: calc(100vh - 120px);
      overflow-y: auto;

      .innter-layout-content {
        padding: 0 15px;
        height: calc(100%);
        width: 100%;
      }
    }
  }
}
</style>
