<!--
 * @FileDescription: 菜单树
-->
<template>
  <div class="menu-tree">
    <div class="menu-tree-top">
      <n-input v-model:value="searchValue" placeholder="请输入菜单名称" />

      <n-button tertiary type="primary" @click="handleInsert">新增菜单</n-button>
    </div>

    <n-tree
      v-model:expanded-keys="expandKeys"
      :data="menus"
      :render-suffix="renderSuffix"
      :selected-keys="selectedKeys"
      :override-default-node-click-behavior="override"
      :show-irrelevant-nodes="false"
      block-line
      draggable
      selectable
      :pattern="searchValue"
      label-field="title"
      key-field="id"
      @drop="handleDrop"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, h, ref, watch } from "vue";
import { NDropdown, NIcon, useThemeVars } from "naive-ui";
import { EllipsisHorizontal, Add } from "@vicons/ionicons5";
import { deleteMenu, dragbleMenu, update } from "@/api/app/menu";
import { message } from "@/utils/Message";
import { useAuth, useMenu } from "@/store/modules/index.ts";

defineOptions({
  name: "MenuTree",
});

const emit = defineEmits(["operation"]);
const menuStore = useMenu();
const authStore = useAuth();
const themeVars = useThemeVars();

const menus = ref<MENU_ITEM[]>([]);

const searchValue = ref("");

const expandKeys = computed({
  get: () => menuStore.expandKeys,
  set: (val) => menuStore.updateExpandKeys(val)
});

const selectedKeys = computed(() => {
  return menuStore.currentNode?.id ? [menuStore.currentNode.id] : [];
});

const renderSuffix = ({ option }: { option: MENU_ITEM }) => {
  return h(
    NDropdown,
    {
      options: [
        {
          label: "新增子节点",
          key: "insert",
          icon: () => h(NIcon, { color: themeVars.value.primaryColor }, { default: () => h(Add)}),
        },
        {
          label: "删除节点",
          key: "delete",
          icon: () => h(NIcon, { color: themeVars.value.errorColor }, { default: () => h(Add)}),
        },
      ],
      onSelect: (key: string) => handleSelect(option, key)
    },
    {
      default: () => {
        return h(NIcon, null, {
          default: () => {
            return h(EllipsisHorizontal);
          }
        });
      }
    }
  )
};

const override = ({ option }: { option: MENU_ITEM }) => {
  menuStore.updateCurrentNode(option);

  if (option.children) {
    return "toggleExpand";
  }

  return "default";
}

/**
 * @description 拖拽节点排序
 *
 */
const handleDrop = ({ node, dragNode, dropPosition }: { node: MENU_ITEM; dragNode: MENU_ITEM, dropPosition: string }) => {
  if (dropPosition !== "inside") {
    if (dragNode.parentId === node.parentId) {
      const sorts = expsitionChange(node, dragNode);

      if (sorts) {
        dragbleMenu({
          menus: sorts.map(item => ({ id: item.id, sort: item.sort}))
        });
        menuStore.updateSort<MENU_ITEM>(menuStore.menuTree);
      }
    } else {
      update({
        ...dragNode,
        parentId: node.parentId
      }).then(res => {
        if (res.code === 200) {
          const findIndex = menuStore.menus.findIndex(f => f.id === res.data.id);
          if (findIndex !== -1) menuStore.updateMenuRoutes(findIndex, 1, res.data);
        }
      });
    }
  } else {
    update({
      ...dragNode,
      parentId: node.id
    }).then(res => {
      if (res.code === 200) {
        const findIndex = menuStore.menus.findIndex(f => f.id === res.data.id);
        if (findIndex !== -1) menuStore.updateMenuRoutes(findIndex, 1, res.data);
      }
    });
  }
};

const getSyncNodes = (tree: MENU_ITEM[], node: MENU_ITEM): MENU_ITEM[] => {
  for (const item of tree) {
    if (item.parentId === node.parentId) {
      return tree;
    }

    if (item.children && item.children.length) {
      const values = getSyncNodes(item.children, node);
      if (values && values.length) return values;
    }
  }

  return [];
};

const expsitionChange = (nodeA: MENU_ITEM, nodeB: MENU_ITEM) => {
  const nodes = getSyncNodes(menuStore.menuTree, nodeA)?.sort((a, b) => a.sort - b.sort);
  if (nodes && nodes.length) {
    const indexA = nodes.findIndex(f => f.id === nodeA.id);
    const indexB = nodes.findIndex(f => f.id === nodeB.id);

    const sort = nodes[indexA].sort;
    nodes[indexA].sort = nodes[indexB].sort;
    nodes[indexB].sort = sort;

    return nodes.sort((a, b) => a.sort - b.sort);
  }
};

const handleSelect = (node: MENU_ITEM, key: string) => {
  if (key === "insert") {
    menuStore.updateCurrentNode(node);
    emit("operation");
  } else if (key === "delete") {
    deleteMenu(node.id).then(res => {
      if (res.data) {
        if (node.id === menuStore.currentNode?.id) menuStore.updateCurrentNode(undefined);
        authStore.updateChecked(false);
        const index = menuStore.menus.findIndex(f => f.id === node.id);
        if (index !== -1) menuStore.updateMenus(index, 1);
        message.success("删除成功");
      }
    });
  }
}

watch(() => menuStore.menuTree, () => {
  menus.value = JSON.parse(JSON.stringify(menuStore.menuTree));
}, { deep: true, immediate: true });

const handleInsert = () => {
  menuStore.updateCurrentNode();
  emit("operation");
};
</script>

<style scoped lang="scss">
.menu-tree {
  height: 100%;
  display: flex;
  flex-direction: column;

  .menu-tree-top {
    display: flex;
    gap: 12px;
    margin-bottom: 12px;
  }

  .n-tree {
    flex: 1;
    overflow-y: auto;

    :deep(.n-tree-node-content__text) {
      padding-top: 5px;
    }
  }
}
</style>
