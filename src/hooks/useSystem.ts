import { useMenu, usePreference, useAuth } from "@/store/modules/index.ts";
import { useRouter } from "vue-router";

export const useSystem = () => {
  const menuStore = useMenu();
  const authStore = useAuth();
  const router = useRouter();
  const preferenceStore = usePreference();

  const exit = () => {
    menuStore.menuTree.forEach((item) => {
      router.removeRoute(item.name);
    });
    router.push("/login");
    menuStore.clear();
    authStore.clear();
    preferenceStore.clear();
  };

  return { exit };
};
