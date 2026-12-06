import { createRouter, createWebHashHistory } from "vue-router";
import type { RouteRecordRaw } from "vue-router";
import { useTitle } from "@vueuse/core";
// import Home from "@/views/home/index.vue";
// import Layout from "@/layout/index.vue";
import Login from "@/views/login/index.vue";

const routes: RouteRecordRaw[] = [
  {
    path: "/",
    name: "Home",
    component: Login,
    meta: {
      title: "DT Utils Login"
    }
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
