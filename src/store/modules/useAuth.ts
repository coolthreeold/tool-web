import { ref } from "vue";
import { defineStore } from "pinia";
import type { UserInfo } from "@/types/global.ts";

export const useAuth = defineStore("auth", () => {
  const token = ref<string | null>();
  const userInfo = ref<UserInfo | null>();

  // 更新 token
  const updateToken = (payload: string) => {
    token.value = payload;
  };

  // 更新用户信息
  const updateUserinfo = (payload: UserInfo) => {
    userInfo.value = payload;
  };

  // 清空存储
  const clear = () => {
    token.value = null;
    userInfo.value = null;
  };

  return {
    token,
    userInfo,
    updateToken,
    updateUserinfo,
    clear,
  };
});