<!--
 * @FileDescription: 菜单管理
-->
<template>
  <n-split v-model:size="size" min="300px" max="500px" class="menu-manage" @drag-end="handleOnDragEnd">
    <template #1>
      <MenuTree @operation="handleOperation" />

      <NewMenuModel v-model="newMenuModelVisble" v-model:is-edit="isEdit" />
    </template>

    <template #2>
      <div v-if="currentNode.id" class="menu-manage-content">
        <n-flex justify="end">
          <n-button type="primary" @click="handleEditMenu">编辑菜单</n-button>
        </n-flex>

        <Descriptions
          :data="currentNode"
          :columns="columns"
          cols="4 s:2 m:3"
          responsive="screen"
        />

      </div>
      <div v-else style="display: flex;height: 100%;">
        <n-empty description="暂未选择操作菜单节点" size="huge" style="margin: auto;" />
      </div>
    </template>

  </n-split>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import MenuTree from "@/components/menuTree/index.vue";
import NewMenuModel from "./components/newMenuModel.vue";
import { Descriptions, type DescriptionColumn, DescriptionColumnType } from "@/components/index.ts";
import { useMenu } from "@/store/modules/useMenu.ts";

defineOptions({
  name: "MenuManage",
});

const size = ref("320px");
const menuStore = useMenu();
const currentNode = computed(() => {
  return menuStore.currentNode as MENU_ITEM || {};
});

const columns = ref<DescriptionColumn[]>([
  {
    label: "菜单名称",
    path: "title",
  },
  {
    label: "组件名称",
    path: "name",
  },
  {
    label: "菜单编码",
    path: "code",
  },
  {
    label: "菜单路径",
    path: "path",
  },
  {
    label: "图标",
    path: "icon",
    type: DescriptionColumnType.ICON,
  },
  {
    label: "组件路径",
    path: "component",
  },
  {
    label: "排序",
    path: "sort",
  },
]);

const newMenuModelVisble = ref(false);
const isEdit = ref(false);
const handleOperation = () => {
  isEdit.value = false;
  newMenuModelVisble.value = true;
};

const handleEditMenu = () => {
  isEdit.value = true;
  newMenuModelVisble.value = true;
}

const handleOnDragEnd = (e: Event) => {
  const target = e.target as EventTarget & { x: number }
  if (target) {
    size.value = target.x + "px";
  }
};
</script>

<style scoped lang="scss">
.menu-manage {
  .menu-tree {
    padding-right: 20px;
  }

  .menu-manage-content {
    margin-left: 20px;

    .n-flex {
      margin-bottom: 12px;
    }
  }
}
</style>
