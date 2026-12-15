import instance from "@/utils/HttpRequest.ts";
import type { Login } from "./types.ts";

export const login: Login = (params) => {
  return instance.post("/auth/login", params);
};

export const register: Login = (params) => {
  return instance.post("/user/register", params);
};

export * from "./types.ts";
