import axios from "axios";
import type { AxiosInstance, AxiosResponse, AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from "axios";
import { useAuth } from "@/store/modules/useAuth.ts";
import { message } from "./Message.ts";

export type RequestCommon = <T = Record<string, unknown>, P = Record<string, unknown>>(url: string, data?: P, config?: AxiosRequestConfig) => PROMISE_RESULT_TYPE<T>;
export class HttpRequest {
  private readonly tokenKey: string;
  // private message: MessageApi;
  readonly instance: AxiosInstance;

  constructor() {
    this.tokenKey = `${import.meta.env.VITE_STORAGE_KEY}_TOKEN`;

    this.instance = axios.create({
      baseURL: `${import.meta.env.VITE_BASE_URL}/api`,
      timeout: 10000
    });

    // this.message = message;
  }

  // 请求拦截
  requust() {
    this.instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const authStore = useAuth();
        if (authStore.token) {
          config.headers!["Authorization"] = authStore.token;
        }

        return config;
      },
      (error: AxiosError) => {
        return Promise.reject(error);
      }
    );
  }

  // 响应拦截
  response() {
    this.instance.interceptors.response.use(
      (response: AxiosResponse) => {
        if (response.data.code !== 200) message.warning(response.data.msg);

        return response.data;
      },
      (error: AxiosError) => {
        if (axios.isCancel(error)) return Promise.reject(error);
        const { code, response, status } = error;
        if (!response) {
          if (code === "ERR_NETWORK") {
            error.message = "网络异常，请检查网络连接后重试";
          } else if (code === "ECONNABORTED" || code === "ETIMEDOUT") {
            error.message = "请求超时，请稍后重试";
          }

          return Promise.reject(error);
        }

        switch (status) {
          case 401:
            localStorage.removeItem(this.tokenKey);
            // 跳登录，注意防止重复跳转
            break;
          case 403:
            error.message = "没有权限访问该资源";
            break;
          case 404:
            error.message = "请求的资源不存在";
            break;
          case 500:
          case 502:
          case 503: {
            // 有后端 msg 就用后端 msg：对未知异常后端给的是「服务器内部错误」，
            // 对可预期的错误给的是具体原因（例如「文件太大：单个文件上限 20MB…」）。
            // 一律盖成「服务异常」等于把唯一能定位的线索扔掉，用户也没法自救。
            const body = response.data as { msg?: unknown } | undefined;
            const backendMsg = body && typeof body === "object" && typeof body.msg === "string" ? body.msg : "";
            error.message = backendMsg || "服务异常，请稍后重试";
            break;
          }
          default:
            error.message = (response.data as RESULT<unknown>).msg || "请求失败";
            break;
        }

        message.error(error.message);
        return Promise.reject(error);
      }
    );
  }

  /**
   * GET、PUST、PUT、DELETE 请求
   * @param url     请求地址
   * @param data  查询参数
   * @param config  额外配置
   */
  get: RequestCommon = (url, data, config = {}) => {
    return this.instance.get(url, { params: data, ...config });
  };

  post: RequestCommon = (...rest) => {
    return this.instance.post(...rest);
  };

  put: RequestCommon = (...rest) => {
    return this.instance.put(...rest);
  };

  delete: RequestCommon = (url: string, data, config) => {
    return this.instance.delete(url, { params: data, ...config });
  };
}

const instance = new HttpRequest();
// 注册请求拦截
instance.requust();
// 注册响应拦截
instance.response();

export default instance;
