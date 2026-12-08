import { usePreference } from "@/store/modules/usePreference.ts";
import { useAuth } from "@/store/modules/useAuth.ts";
import { useRouter } from "vue-router";

export const usePreferenceFunction = () => {
  const preferenceStore = usePreference();
  const authStore = useAuth();
  const router = useRouter();

  // 菜单展开 / 收起
  const menuCollapse = () => {
    preferenceStore.updateSiderBar({ collapsed: !preferenceStore.preference.siderBar.collapsed });
  };

  // 是否显示菜单
  const menuVisible = () => {
    preferenceStore.updateSiderBar({ show: !preferenceStore.preference.siderBar.show });
  };

  // 退出登录
  const exit = () => {
    // preferenceStore.clear();
    authStore.clear();
    router.push("/login");
  };

  return {
    menuCollapse,
    menuVisible,
    exit,
  };
};