import { ref, type Ref } from "vue";
import { defineStore } from "pinia";
import { getStorageKey } from "@/utils/Common.ts";

const AUTH_KEY = getStorageKey("AUTH");
export interface AuthStore {
  token: Ref<string | null>;
  userInfo: Ref<USER_INFO | null>;
  permissions: Ref<string[]>;
  isChecked: Ref<boolean>;
  isSuperAdmin: Ref<boolean>;
  updateToken: (payload: string) => void;
  updateUserinfo: (payload: USER_INFO) => void;
  updatePermissions: (payload: string[]) => void;
  updateIsSuperAdmin: (payload: boolean) => void;
  updateChecked: (payload: boolean) => void;
  clear: () => void;
}

export const useAuth = defineStore(
  "auth",
  (): AuthStore => {
    const token = ref();
    const userInfo = ref();
    const permissions = ref<string[]>([]);
    const isChecked = ref<boolean>(false);
    const isSuperAdmin = ref<boolean>(false);

    // 更新 token
    const updateToken = (payload: string) => {
      token.value = `Bearer ${payload}`;
    };

    // 更新用户信息
    const updateUserinfo = (payload: USER_INFO) => {
      userInfo.value = payload;
    };

    // 更新权限
    const updatePermissions = (payload: string[]) => {
      permissions.value = payload;
    };

    // 更新是否为超级管理员
    const updateIsSuperAdmin = (payload: boolean) => {
      isSuperAdmin.value = payload;
    };

    // 更新是否加载路由？
    const updateChecked = (payload: boolean) => {
      isChecked.value = payload;
    };

    // 清空存储
    const clear = () => {
      token.value = null;
      userInfo.value = null;
      permissions.value = [];
      isSuperAdmin.value = false;
      isChecked.value = false;
    };

    return {
      token,
      userInfo,
      isChecked,
      permissions,
      isSuperAdmin,
      updateChecked,
      updateToken,
      updateUserinfo,
      updatePermissions,
      updateIsSuperAdmin,
      clear
    };
  },
  {
    persist: {
      key: AUTH_KEY,
      storage: localStorage,
      pick: ["token", "userInfo"]
    }
  }
);
