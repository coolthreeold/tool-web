<!--
 * @FileDescription: 该文件的组件是布局的header
-->
<template>
  <n-layout-header bordered class="header-container">
    <Logo v-show="showLogo" :size="32" font-size="24px" :float-y="0" />

    <n-popover v-if="showCollapse" trigger="hover">
      <template #trigger>
        <span class="icon-button expand-button" @click="handleExpand">
          <n-icon :size="20"><Menu /></n-icon>
        </span>
      </template>

      <span>{{ preference.siderBar.show ? "收起菜单" : "展开菜单" }}</span>
    </n-popover>

    <span class="icon-button mobile-menu" @click="handleShowMenu">
      <n-icon :size="20"><AppsSharp /></n-icon>
    </span>

    <HorizaitonMenu v-if="showMenu" />

    <n-popover trigger="hover">
      <template #trigger>
        <span class="icon-button circle" title="设置" @click="emit('setting')">
          <n-icon :size="16"><SettingsOutline /></n-icon>
        </span>
      </template>

      <span>偏好设置</span>
    </n-popover>
  </n-layout-header>
</template>

<script setup lang="ts">
import { computed, toRefs } from "vue";
import { Logo } from "@/components/index.ts";
import HorizaitonMenu from "./horizationMenu.vue";
import { Menu, SettingsOutline, AppsSharp } from "@vicons/ionicons5";
import { LayoutMode } from "@/preference/index.ts";
import { usePreference, useMobileOperation } from "@/store/modules/index.ts";

defineOptions({
  name: "HeaderContainer"
});

const emit = defineEmits(["setting"]);
const mobileStore = useMobileOperation();
const preferenceStore = usePreference();
const { preference } = toRefs(preferenceStore);

// 布局 horization || sider header 中显示 logo
const showLogo = computed(() => {
  return preference.value.app.layout === LayoutMode.sider || preference.value.app.layout === LayoutMode.horizontal;
});

// 布局为 vertical 与 sider 时才展示是否收起菜单
const showCollapse = computed(() => {
  return preference.value.app.layout === LayoutMode.vertical || preference.value.app.layout === LayoutMode.sider;
});

const showMenu = computed(() => {
  return preference.value.app.layout === LayoutMode.horizontal;
});

const handleExpand = () => preferenceStore.updateSiderBar({ show: !preferenceStore.preference.siderBar.show });

const handleShowMenu = () => {
  mobileStore.updateShowMenu();
};
</script>

<style scoped lang="scss">
.header-container {
  width: 100%;
  height: 50px;
  display: flex;
  align-items: center;
  padding: 0 8px;
  display: flex;

  .logo {
    height: 50px;
    width: 230px;
  }

  .menu-container {
    flex: 1;
  }

  .icon-button {
    display: flex;
    cursor: pointer;
    padding: 5px;
    height: 30px;
    width: 30px;
    border-radius: 5px;
    background-color: var(--n-color);

    &.circle {
      border-radius: 50%;
      margin-left: auto;
    }

    .n-icon {
      margin: auto;
    }

    &:hover {
      filter: brightness(1.5);
    }
  }

  .mobile-menu {
    display: none;
  }

  .circle ~ .circle {
    margin-left: 0;
  }
}

:deep(.n-menu .n-menu-item-content-header) {
  padding-top: 3px !important;
}

@media screen and (max-width: 780px) {
  .header-container {
    .expand-button {
      display: none;
    }

    .mobile-menu {
      display: block;
    }
  }
}
</style>
