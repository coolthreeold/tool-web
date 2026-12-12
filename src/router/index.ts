import { createRouter, createWebHashHistory } from "vue-router";
import type { RouteRecordRaw } from "vue-router";
import { createRouterGuard } from ".//guard.ts";
import { BASIC_ROUTES } from "./routes/core.ts";

export const routes: RouteRecordRaw[] = BASIC_ROUTES;

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

createRouterGuard(router);

export default router;
