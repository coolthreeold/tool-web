export interface LoginResult {
  accessToken: string;
  user: USER_INFO;
  permissions: string[];
  isSuperAdmin: boolean;
};

export interface LoginParams {
  username: string;
  password: string;
};

export type Login = (params: LoginParams) => PROMISE_RESULT_TYPE<LoginResult>;