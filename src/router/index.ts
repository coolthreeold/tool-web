import { createRouter, createWebHashHistory } from "vue-router";
import type { RouteRecordRaw } from "vue-router";
import { useTitle } from "@vueuse/core";
import Home from "@/views/home/index.vue";
// import Layout from "@/layout/index.vue";
import LayoutContainer from "@/layout/layoutContainer.vue";
import Login from "@/views/login/index.vue";

// 白名单
export const whiteRoutes: RouteRecordRaw[] = [
  {
    path: "/home",
    name: "Home",
    component: Home,
    meta: {
      title: "首页",
      icon: "HomeOutline",
    },
  },
  {
    path: "/systemMange",
    name: "SystemManage",
    meta: {
      title: "系统管理",
      icon: "SettingsOutline",
    },
    redirect: "/account",
    children: [
      {
        path: "/account",
        name: "Account",
        component: () => import("@/views/systemManage/account/index.vue"),
        meta: {
          title: "用户管理",
          icon: "PersonOutline",
        },
      },
      {
        path: "/role",
        name: "Role",
        component: () => import("@/views/systemManage/role/index.vue"),
        meta: {
          title: "角色管理",
          icon: "PeopleOutline",
        },
      }
    ],
  }
];

export const routes: RouteRecordRaw[] = [
  {
    path: "/login",
    name: "Login",
    component: Login,
    meta: {
      title: "登录 DT Utils",
    },
  },
  {
    path: "/",
    name: "",
    component: LayoutContainer,
    redirect: "/home",
    children: [
      ...whiteRoutes,
    ],
  }
];

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

router.beforeEach((to) => {
  const title = to.meta.title || import.meta.env.VITE_APP_TITLE;
  useTitle(title);
});

export default router;
