<!--
 * @FileDescription: 菜单组件
-->
<template>
    <n-layout-sider
      v-if="siderBar.show"
      :width="dynamicWidth"
      collapse-mode="width"
      :collapsed="collapsed"
      :collapsed-width="collapsedWidth"
      :inverted="siderBar.isDark"
      bordered
    >
    <div class="menu-wrap">
        <div class="menu-wrap-content">
          <div v-if="showIconMenu" class="menu-wrap-content-icons">
            <Logo :size="32" :show-title="false" font-size="24px" />

            <n-menu
              :collapsed="true"
              :icon-size="16"
              :collapsed-icon-size="16"
              :options="singleMenus"
              :collapsed-width="60"
              :inverted="siderBar.isDark"
              key-field="key"
              @update:value="handleIconMenuChange"
            />
          </div>

          <div v-if="showMenuList" :class="{ 'menu-list-collapsed': collapsed }" class="menu-wrap-content-list">
            <Logo v-show="showMenuListLogo" :show-icon="showLogo" :size="32" font-size="24px" />

            <n-menu
              ref="menuRef"
              :value="siderMenuTreeSelectedKeys"
              :options="menuStore.siderMenuTree"
              :icon-size="16"
              :inverted="siderBar.isDark"
              :collapsed="collapsed"
              :collapsed-icon-size="16"
              :collapsed-width="60"
              accordion
              key-field="key"
            />
          </div>
        </div>

        <div :class="{ 'menu-function-expand': showIconMenu }" class="menu-function">
          <n-button quaternary circle type="primary" size="large" @click="handleCollapse">
            <template #icon>
              <n-icon>
                <CaretBackCircleSharp v-show="!collapsed" />
                <CaretForwardCircle v-show="collapsed" />
              </n-icon>
            </template>
          </n-button>

          <n-button quaternary circle type="primary" size="large" @click="handleExit">
            <template #icon>
              <n-icon><Exit  /></n-icon>
            </template>
          </n-button>
        </div>
      </div>
    </n-layout-sider>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { Logo } from "@/components/index.ts";
import { SiderBarMode, LayoutMode } from "@/preference/index.ts";
import { CaretBackCircleSharp, CaretForwardCircle, Exit } from "@vicons/ionicons5";
import { useMenu, usePreference, type SiderMenuTreeNode } from "@/store/modules/index.ts";
import { type MenuOption } from "naive-ui";
import { useSystem } from "@/hooks/useSystem.ts";

defineOptions({
  name: "MenuContainer",
});

const menuStore = useMenu();
const preferenceStore = usePreference();
const { exit } = useSystem();

const singleMenus = computed(() => {
  return menuStore.siderMenuTree.map(route => {
    return {
      ...route,
      children: undefined,
    };
  });
});

const doubleMenuTree = ref<SiderMenuTreeNode[]>();

const siderMenuTreeSelectedKeys = computed(() => {
  return menuStore.siderMenuTreeSelectedKeys;
});

const siderBar = computed(() => {
  return preferenceStore.preference.siderBar;
});

const showLogo = computed(() => {
  return preferenceStore.preference.app.layout === LayoutMode.vertical;
});

/**
 * @description 遍历树返回某个字段的数组
 * @param { array } tree 树结构
 * @returns 遍历树返回某个字段的数组
 */

// 双列时显示 icon
const showIconMenu = computed((): boolean => {
  return siderBar.value.mode === SiderBarMode["double-column"];
});

// 显示第二列菜单
const showMenuList = computed(() => {
  // 双列时 数据为空时不显示
  if (showIconMenu.value) {
    return menuList.value.length > 0;
  }

  return doubleMenuTree.value;
});

const collapsed = computed(() => {
  return preferenceStore.preference.siderBar.collapsed;
});

const showMenuListLogo = computed(() => {
  return !collapsed.value && preferenceStore.preference.app.layout !== LayoutMode.sider;
});

// 动态设置 sider 宽度
const dynamicWidth = computed(() => {
  // 双列
  if (showIconMenu.value) {
    if (!showMenuList.value && collapsed.value) {
      return 60;
    } else if (!showMenuList.value && !collapsed.value) {
      return 60;
    }
  }

  return 230;
});

const collapsedWidth = computed(() => {
  if (showIconMenu.value && showMenuList.value) {
    return 120;
  }

  return 60;
});

const menuList = ref<MenuOption[]>([]);

const handleIconMenuChange = (key: number) => {
  if (!showIconMenu.value) return;

  const find = menuStore.siderMenuTree.find((item) => item.id === key);
  if (find?.children) {
    menuList.value = find.children as unknown as MenuOption[] || [];
  } else {
    menuList.value = [];
  }
};

watch(() => showIconMenu.value, (value: boolean) => {
  if (value) {
    menuList.value = [];
  } else {
    menuList.value = menuStore.siderMenuTree;
  }
}, { immediate: true });

watch(() => menuStore.siderMenuTree, () => {
  if (!showIconMenu.value) doubleMenuTree.value = menuStore.siderMenuTree;
}, { immediate: true, deep: true });

const handleCollapse = () => preferenceStore.updateSiderBar({ collapsed: !preferenceStore.preference.siderBar.collapsed });
const handleExit = () => exit();
</script>

<style scoped lang="scss">
.logo {
  height: 50px;
  margin-left: 12px;

  :deep(.logo__title) {
    margin-left: 20px !important;
  }
}

.n-layout-sider {
  min-height: 100%;
  overflow: hidden;

  .n-config-provider {
    height: 100%;
    overflow: hidden;

    .n-menu {
      height: 100%;
      overflow-y: auto;
    }
  }
}

.menu-wrap {
  display: flex;
  flex-direction: column;
  height: 100%;

  .menu-wrap-content {
    flex: 1;
    display: flex;

    .menu-wrap-content-icons {
      max-width: 60px;
      min-width: 60px;
      border-right: 1px solid var(--n-border-color);
      overflow: hidden;

      .n-menu {
        height: calc(100% - 50px);
      }
    }

    .menu-wrap-content-list {
      flex: 1;

      .n-menu {
        height: calc(100% - 50px);
      }

      &.menu-list-collapsed {
        max-width: 60px;
        min-width: 60px;

        .n-menu {
          height: 100%;
        }
      }
    }
  }

  .menu-function {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    flex-wrap: wrap-reverse;
    justify-content: space-between;
    padding: 12px 8px;
    overflow: hidden;

    &.menu-function-expand {
      flex-wrap: wrap;            // 展开时恢复正常换行
      flex-direction: row-reverse;
    }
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

@media screen and (max-width: 500px) {
  .n-layout-sider {
    display: none;
  }
}
</style>
