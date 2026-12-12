import { resolveView } from "@/utils/Dynamic.ts";
import type { RouteRecordRaw, RouteRecordRedirectOption } from "vue-router";

export interface MenuNode {
  path: string;
  name: string;
  meta: Record<string, string>;
  component?: Promise<unknown>;
  children?: RouteRecordRaw[];
};

export const LOGIN_PATH = "/login";

export const BASIC_ROUTES = [
  {
    path: "/",
    name: "Layout",
    component: () => import("@/layout/index.vue"),
    children: [],
  },
  {
    path: "/login",
    name: "Login",
    component: () => import("@/views/login/index.vue"),
    meta: {
      title: "登录 DT Utils",
    },
  },
  {
    path: "/:pathMatch(.*)*",
    name: "pageNotFound",
    component: () => import("@/views/notFund/pageNotFund.vue"),
    meta: {
      title: "404",
    },
  },
];

export const formatRoute = (node: MENU_ITEM, redirectPreffix?: RouteRecordRedirectOption) => {
  const route: MenuNode = {
    path: node.path, // 相对路径，给 children 用
    name: node.name,
    meta: {
      title: node.title,
      icon: node.icon,
    },
  };

  if (node.children && node.children.length) {
    // 分组无组件，自动重定向到第一个子页面
    const firstChildFullPath = redirectPreffix ? `${redirectPreffix}/${node.children[0].path}` : `/${node.path}/${node.children[0].path}`;
    (route as RouteRecordRaw).redirect = firstChildFullPath;
    // 重点：传给子节点的是【当前完整路径】，不是 redirect！
    route.children = transformMenutreeToRouteTree(node.children, (route as RouteRecordRaw).redirect);
  } else {
    (route as RouteRecordRaw).component = resolveView(node.component);
  }

  return route as RouteRecordRaw;
};


// 将菜单树转换为路由树
export const transformMenutreeToRouteTree = (
  menus: MENU_ITEM[],
  redirectPreffix?: RouteRecordRedirectOption
): RouteRecordRaw[] => {
  return menus.map(node => {
    return formatRoute(node, redirectPreffix);
  }) as RouteRecordRaw[];
};