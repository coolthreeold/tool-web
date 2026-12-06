export const ResultCode = {
  SUCCESS: 200,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  SERVER_ERROR: 500,

  // 业务自定义码
  USER_NOT_EXIST: 1001,
  PASSWORD_ERROR: 1002,
  ACCOUNT_DISABLE: 1003,
} as const;

export type ReusltCodeValue = (typeof ResultCode)[keyof typeof ResultCode];

// 配套消息映射，一起维护
export const ResultMsg: Record<ReusltCodeValue, string> = {
  [ResultCode.SUCCESS]: "请求成功",
  [ResultCode.UNAUTHORIZED]: "未登录或登录已过期，请重新登录",
  [ResultCode.FORBIDDEN]: "没有权限访问该资源",
  [ResultCode.NOT_FOUND]: "请求的资源不存在",
  [ResultCode.SERVER_ERROR]: "服务器异常，请稍后重试",
  [ResultCode.USER_NOT_EXIST]: "账号不存在",
  [ResultCode.PASSWORD_ERROR]: "密码错误",
  [ResultCode.ACCOUNT_DISABLE]: "账号已被禁用，请联系管理员",
};