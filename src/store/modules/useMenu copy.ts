import { ref } from "vue";
import { defineStore } from "pinia";
import { query } from "@/api/app/menu.ts";
import { getStorageKey } from "@/utils/Common.ts";
import { useRouter } from "vue-router";
import { formatRoute } from "@/router/routes/core.ts";
import { cloneDeep } from "lodash";

export type TraverseMenuTreeResult = {
  roots: MENU_ITEM[];
  flatMap: Map<number, MENU_ITEM>;
};

const MENU_KEY = getStorageKey("MENU");

// 遍历并组成树结构
export const traverseMenuTree = (menus: MENU_ITEM[]): TraverseMenuTreeResult => {
  const flatMap = new Map<number, MENU_ITEM>();

  // 第一步：全部存入 map，初始化 children
  for (const item of menus) {
    flatMap.set(item.id, { ...item, children: [] });
  }

  const roots: MENU_ITEM[] = [];

  for (const item of menus) {
    const node = flatMap.get(item.id)!;

    if (item.parentId === 0) {
      // 根节点
      roots.push(node);
    } else {
      // 找父节点挂载
      const parent = flatMap.get(item.parentId);
      if (parent) {
        parent.children!.push(node);
      }
    }
  }

  // 递归排序：按 sort 升序
  const sortTree = (list: MENU_ITEM[]) => {
    list.sort((a, b) => a.sort - b.sort);
    list.forEach(n => {
      if (n.children && n.children.length > 0) {
        sortTree(n.children);
      }
    });
  };
  sortTree(roots);

  return {
    roots,
    flatMap
  };
};

// 返回所有节点
export const getAllMenuNodes = (menus: MENU_ITEM[]): MENU_ITEM[] => {
  return menus.flatMap((route) => [route, ...(route.children ?? [])]);
};

export const useMenu = defineStore("menu" , () => {
  const menuTree = ref<MENU_ITEM[]>([]);
  const currentTreeNode = ref<MENU_ITEM | null>();
  const newMenuModelVisible = ref(false);
  const selectedKey = ref<string>();
  const expands = ref<number[]>([]);
  const router = useRouter();

  const updateMenuTree = (menus: MENU_ITEM[]) => {
    menuTree.value = menus;
  };

  const updateCurrentTreeNode = (node: MENU_ITEM | null) => {
    currentTreeNode.value = node;
  };

  const updateNewMenuModelVisible = (val: boolean) => {
    newMenuModelVisible.value = val;
  };

  const updateSelectedKeys = (val: string) => {
    selectedKey.value = val;
  };

  // 新增或编辑菜单节点
  const operationTreeNode = (node: MENU_ITEM, type: "insert" | "update" | "delete") => {
    if (type === "insert" && node.parentId === 0) {
      menuTree.value.push(node);
      return;
    }

    const loop = (list: MENU_ITEM[], parentPath: string = "/", parentName: string = "Layout") => {
      for (const item of list) {
        const currentFullPath = `${parentPath}${item.path}`;

        if (item.id === node.parentId && type === "insert") {
          item.children!.push(node);
          router.addRoute(item.name!, formatRoute(cloneDeep(node), currentFullPath));

          item.children = item.children!.sort((a, b) => a.sort - b.sort);

          break;
        } else if (item.id === node.id && (type === "update" || type === "delete")) {
          router.removeRoute(item.name!);
          if (type === "update") {
            Object.assign(item, node);
            router.addRoute(parentName, formatRoute(cloneDeep(item), currentFullPath));
          } else if (type === "delete") {
            list.splice(list.findIndex(f => f.id === item.id), 1);
          }

          break;
        } else {
          if (item.children) {
            loop(item.children!, currentFullPath);
          }
        }
      }

      return list;
    };

    menuTree.value = loop(menuTree.value);
    console.log("==========================", menuTree.value);
  };

  const clear = () => {
    menuTree.value = [];
    currentTreeNode.value = null;
    newMenuModelVisible.value = false;
    selectedKey.value = "";
  };

  const getMenu = async () => {
    const res = await query();
    if (res.code === 200) {
      const { roots } = traverseMenuTree(res.data.menus);
      menuTree.value = roots;
    }
  };

  return {
    getMenu,
    menuTree,
    selectedKey,
    expands,
    updateMenuTree,
    currentTreeNode,
    updateCurrentTreeNode,
    newMenuModelVisible,
    updateSelectedKeys,
    operationTreeNode,
    updateNewMenuModelVisible,
    clear,
  };
},
{
  persist: {
    key: MENU_KEY,
    pick: ["menuTree"],
  }
}
);