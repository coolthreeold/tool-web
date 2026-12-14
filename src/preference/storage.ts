import type { Preference } from "./types.ts";
import { getPreferenceStorageKey } from "@/utils/Common.ts";

class PreferenceLocalStorage {
  readonly key: string;
  readonly oldKey: string;
  readonly versionKey: string;
  private storage: Storage;

  constructor() {
    this.storage = localStorage;
    const { key, oldKey, versionKey } = getPreferenceStorageKey();
    this.key = key;
    this.oldKey = oldKey;
    this.versionKey = versionKey;
  }

  getItem<T>(key: string): T | null {
    try {
      const item = this.storage.getItem(key);
      if (!item) return null;

      return JSON.parse(item);
    } catch (error) {
      console.error("[PreferenceStorage] getItem error:", error);
      return null;
    }
  }

  setItem<T>(key: string, value: T): void {
    try {
      this.storage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error("[PreferenceStorage] setItem error:", error);
    }
  }

  removeItem(key: string): void {
    this.storage.removeItem(key);
  }

  // 直接获取 Preference 存储
  getPreferenceStorage(isOld = false): Preference | null {
    try {
      return this.getItem<Preference>(isOld ? this.oldKey : this.key);
    } catch (error) {
      console.error("[PreferenceStorage] getPreferenceStorage error:", error);
      return null;
    }
  }

  // 直接设置 Preference 存储
  setPreferenceStorage(valuereference: Preference): void {
    this.setItem(this.key, valuereference);
  }

  // 设置旧的 version 存储
  setVersionKey(): void {
    this.setItem(this.versionKey, __VITE_VERSION__);
  }

  // 直接删除 Preference 存储
  removePreferenceStorage(): void {
    this.removeItem(this.key);
  }

  // 直接删除旧 Preference 存储
  removeOldPreferenceStorage(): void {
    this.removeItem(this.oldKey);
  }
}

export const preferenceLocalStorage = new PreferenceLocalStorage();
