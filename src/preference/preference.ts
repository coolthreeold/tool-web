import { preferenceLocalStorage } from "./storage";
import { defaultPreference } from "./defaultPreference";
import { deepClone } from "@/utils/Common.ts";
import { type Preference } from "./types";

/** 递归可选，支持只传差异字段 */
export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends readonly (infer U)[] ? U[] : T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export interface MergeOptions {
  /** null 是否算「没有值」，默认 true（符合「无值取 obj2」） */
  nullAsMissing?: boolean;
  /** 空字符串是否算「没有值」，默认 false */
  emptyStringAsMissing?: boolean;
}

const isPlainObject = (v: unknown): v is Record<string, unknown> => {
  if (typeof v !== "object" || v === null) return false;
  const proto = Object.getPrototypeOf(v);
  return proto === Object.prototype || proto === null;
};

/** 深拷贝：返回的新对象与入参完全脱钩 */
function cloneDeep<T>(v: T): T {
  if (Array.isArray(v)) return v.map(cloneDeep) as unknown as T;
  if (isPlainObject(v)) {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(v)) out[k] = cloneDeep(v[k]);
    return out as T;
  }
  if (v instanceof Date) return new Date(v.getTime()) as unknown as T;
  return v;
}

function makeIsMissing({ nullAsMissing = true, emptyStringAsMissing = false }: MergeOptions) {
  return (v: unknown): boolean => v === undefined || (nullAsMissing && v === null) || (emptyStringAsMissing && v === "");
}

function mergeValue(a: unknown, b: unknown, isMissing: (v: unknown) => boolean): unknown {
  // a、b 都是普通对象：只以 a 的 key 为准，不新增 a 没有的 key
  if (isPlainObject(a) && isPlainObject(b)) {
    const out: Record<string, unknown> = {};
    // 只遍历 obj1(a) 的 key
    for (const key of Object.keys(a)) {
      const valA = a[key];
      const valB = b[key];
      // 如果 b 这个字段不是缺失值，递归合并；否则保留 a
      if (!isMissing(valB)) {
        out[key] = mergeValue(valA, valB, isMissing);
      } else {
        out[key] = cloneDeep(valA);
      }
    }
    return out;
  }

  // 数组：直接取 b 的数组（如果你不想覆盖，这里可以改成别的策略）
  if (Array.isArray(a) && Array.isArray(b)) {
    return cloneDeep(b);
  }

  // 基础类型：b 有效就取 b，否则保留 a
  if (!isMissing(b)) {
    return cloneDeep(b);
  }
  return cloneDeep(a);
}

/** 通用入口：返回类型由第一个泛型参数决定 */
export function deepMerge<T>(obj1: DeepPartial<T>, obj2: DeepPartial<T>, options: MergeOptions = {}): T {
  return mergeValue(obj1, obj2, makeIsMissing(options)) as T;
}

/** Preference 专用：两个参数都必须是完整 Preference，返回值必然完整 */
export function mergePreference(obj1: Preference, obj2: Preference, options: MergeOptions = {}): Preference {
  return deepMerge<Preference>(obj1, obj2, options);
}

export class PreferenceStorage {
  preference: Preference;

  constructor() {
    const value = deepClone(defaultPreference);
    this.preference = deepClone(value);
  }

  get() {
    return this.preference;
  }

  // 读取并合并为 Preference
  async initPreference() {
    try {
      const oPrefefence = preferenceLocalStorage.getPreferenceStorage(true);
      if (oPrefefence) {
        // 同步合并，不需要 Promise
        const merged = mergePreference(this.preference, oPrefefence);

        this.preference = merged as Preference;
        preferenceLocalStorage.removeOldPreferenceStorage();
      }
    } catch (error) {
      console.error("[preference] 读取失败，使用默认配置", error);
    } finally {
      // 保存、清理旧配置放到 finally 没问题，无论成功失败都持久化当前 preference
      preferenceLocalStorage.setPreferenceStorage(this.preference);
      preferenceLocalStorage.setVersionKey();
    }
  }

  // 保存 preference (持久化)
  save(preference: Preference) {
    try {
      this.preference = preference;
      preferenceLocalStorage.setPreferenceStorage(preference);
    } catch (error) {
      console.error("[preference] 保存失败", error);
    }
  }
}

export const preferenceStorage = new PreferenceStorage();
