import type { RequestPromise } from "@/utils/HttpRequest.ts";
import type { UserInfo } from "@/types/global.ts";

export interface LoginResult {
  token: string;
  userinfo: UserInfo;
};

export interface LoginParams {
  username: string;
  password: string;
};

export type Login = (params: LoginParams) => RequestPromise<LoginResult>;