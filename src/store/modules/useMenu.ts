import { h, ref, type Ref, type VNode } from "vue";
import { defineStore } from "pinia";
import { query } from "@/api/app/menu.ts";
import { cloneDeep } from "lodash";
import { transformMenutreeToRouteTree } from "@/router/routes/core.ts";
import { useRouter, RouterLink, type RouteRecordRaw, type RouteRecordRedirectOption } from "vue-router";
import { renderIcon } from "@/utils/Dynamic.ts";

export type SiderMenuTreeNode = Pick<MENU_ITEM, "id" | "parentId" | "sort"> & {
  label: () => VNode;
  icon: () => VNode;
  key: string;
  children?: SiderMenuTreeNode[];
};

type UpdateMenusType = (start: number, operation: number, ...item: MENU_ITEM[]) => void;

interface UseMenuResult {
  menus: Ref<MENU_ITEM[]>;
  menuTree: Ref<MENU_ITEM[]>;
  treeRoutes: Ref<RouteRecordRaw[]>;
  siderMenuTreeSelectedKeys: Ref<string | undefined>;
  siderMenuTree: Ref<SiderMenuTreeNode[]>;
  updateMenus: UpdateMenusType;
  expandKeys: Ref<number[]>;
  currentNode: Ref<MENU_ITEM | undefined>;
  updateSort: <T extends MENU_ITEM>(values: T[]) => T[];
  getMenus: () => Promise<void>;
  addRoute: () => RouteRecordRedirectOption;
  updateSiderMenuTreeSelectedKeys: (key: string) => void;
  updateSiderMenuTreeSelecredKeys: (keys: string[]) => void;
  clear: () => void;
  clearRoute: () => void;
  updateExpandKeys: (keys: number[]) => void;
  updateCurrentNode: (menu?: MENU_ITEM) => void;
  updateMenuRoutes: UpdateMenusType;
}

export const menuTreeSort = (menus: MENU_ITEM[]): MENU_ITEM[] => {
  return menus
    .map((menu) => {
      if (menu.children) {
        menu.children = menuTreeSort(menu.children);
      }

      return menu;
    })
    .sort((a, b) => a.sort - b.sort);
};

export const transitions = (menus: MENU_ITEM[]): MENU_ITEM[] => {
  const cloneMenus = cloneDeep(menus);
  const flatMap = new Map<number, MENU_ITEM>();

  cloneMenus.forEach((menu) => {
    flatMap.set(menu.id, menu);
    if (!menu.children) menu.children = [];

    menus.forEach((child) => {
      if (child.parentId === menu.id) {
        menu.children!.push(child);
      }
    });
  });

  const menuTree = cloneMenus.filter((menu) => menu.parentId === 0);

  return menuTreeSort(menuTree);
};

export const transitionSiderMenuTree = (tree: MENU_ITEM[], parentPath: string = ""): SiderMenuTreeNode[] => {
  return tree
    .map((route) => {
      const key = parentPath ? `${parentPath}/${route.path}` : `/${route.path}`;
      const label = () => h(RouterLink, { to: key }, { default: () => route.title });

      return {
        key,
        label,
        id: route.id,
        parentId: route.parentId,
        sort: route.sort,
        icon: () => renderIcon(route.icon, { size: 16 }),
        children: route.children && route.children.length ? transitionSiderMenuTree(route.children, key) : undefined
      };
    })
    .sort((a, b) => a.sort - b.sort) as SiderMenuTreeNode[];
};

export const useMenu = defineStore("menu", (): UseMenuResult => {
  // 备份 menus
  const menus = ref<MENU_ITEM[]>([]);
  const menuTree = ref<MENU_ITEM[]>([]);
  // 路由树
  const treeRoutes = ref<RouteRecordRaw[]>([]);
  // 菜单管理页
  const siderMenuTree = ref<SiderMenuTreeNode[]>([]);
  const siderMenuTreeSelectedKeys = ref<string>();
  const siderMenuTreeExpandKeys = ref<string[]>([]);
  // 菜单管理
  const currentNode = ref<MENU_ITEM>();
  const expandKeys = ref<number[]>([]);

  const router = useRouter();

  const getMenus = async () => {
    const res = await query();
    if (res.code === 200) {
      menus.value = res.data.menus;
      update();
    }
  };

  const addRoute = (): RouteRecordRedirectOption => {
    treeRoutes.value.forEach((route) => {
      router.addRoute("Layout", route);
    });

    if (treeRoutes.value.length) {
      if (treeRoutes.value[0].redirect) {
        return treeRoutes.value[0].redirect;
      }

      return treeRoutes.value[0].path;
    }

    return "/";
  };

  const updateExpandKeys = (keys: number[]) => {
    expandKeys.value = keys;
  };

  const updateSiderMenuTreeSelectedKeys = (key: string) => {
    siderMenuTreeSelectedKeys.value = key;
  };

  const updateSiderMenuTreeSelecredKeys = (keys: string[]) => {
    siderMenuTreeExpandKeys.value = keys;
  };

  const updateSort = <T extends MENU_ITEM>(values: T[]) => {
    return values
      .map((item, index) => {
        item.sort = index + 1;

        if (item.children && item.children.length) {
          item.children = updateSort(item.children);
        }

        return item;
      })
      .sort((a, b) => a.sort - b.sort);
  };

  const clearRoute = () => {
    treeRoutes.value.forEach((route) => {
      router.removeRoute(route.name!);
    });
  };

  const updateMenus: UpdateMenusType = (...arg) => {
    menus.value.splice(...arg);
    update();
  };

  const updateMenuRoutes: UpdateMenusType = (start, operation, node) => {
    menus.value.splice(start, operation, node);
    treeRoutes.value.forEach((node) => {
      router.removeRoute(node.name as string);
    });

    update();

    treeRoutes.value.forEach((route) => {
      router.addRoute("Layout", route);
    });
  };

  const updateCurrentNode = (node?: MENU_ITEM) => {
    currentNode.value = node;
  };

  const update = () => {
    menuTree.value = transitions(menus.value);
    treeRoutes.value = transformMenutreeToRouteTree(menuTree.value);
    siderMenuTree.value = transitionSiderMenuTree(menuTree.value);
  };

  const clear = () => {
    menus.value = [];
    menuTree.value = [];
    treeRoutes.value = [];
    siderMenuTreeExpandKeys.value = [];
    currentNode.value = undefined;
    expandKeys.value = [];
    siderMenuTreeSelectedKeys.value = undefined;
  };

  return {
    menus,
    menuTree,
    getMenus,
    treeRoutes,
    expandKeys,
    currentNode,
    updateSort,
    siderMenuTree,
    updateCurrentNode,
    siderMenuTreeSelectedKeys,
    updateSiderMenuTreeSelectedKeys,
    updateSiderMenuTreeSelecredKeys,
    updateExpandKeys,
    addRoute,
    updateMenus,
    clearRoute,
    updateMenuRoutes,
    clear
  };
});
