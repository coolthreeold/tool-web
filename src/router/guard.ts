import { type Router, type RouteRecordRedirectOption } from "vue-router";
import { useAuth } from "@/store/modules/useAuth.ts";
import { useMenu } from "@/store/modules/useMenu.ts";
import { LOGIN_PATH } from "@/router/routes/core.ts";

// 路由守卫
export const createRouterGuard = (router: Router) => {
  router.beforeEach(async (to) => {
    const authStore = useAuth();
    const menuStore = useMenu();

    if (to.path === LOGIN_PATH) {
      if (authStore.token) {
        menuStore.treeRoutes.forEach(route => {
          router.removeRoute(route.name!);
        });
        authStore.clear();
        menuStore.clear();
      }

      return true;
    }

    if (!authStore.token) {
      return {
        path: LOGIN_PATH,
        replace: true
      };
    }

    if (authStore.isChecked) {
      menuStore.updateSiderMenuTreeSelectedKeys(to.path);
      return true;
    }

    authStore.updateChecked(true);
    let redirectPath: RouteRecordRedirectOption;
    try {
      await menuStore.getMenus();
      redirectPath = menuStore.addRoute();
    } catch {
      authStore.updateChecked(false);
      authStore.clear();
      return { path: LOGIN_PATH, replace: true };
    }

    return {
      ...router.resolve(redirectPath as string),
      replace: true
    };
  });
};
