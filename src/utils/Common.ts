/**
 * @description 获取偏好设置的 storage 键
 * @returns { oldKey: string; key: string } 旧版本号 key ,当前版本号 key
 */
export const getPreferenceStorageKey = () => {
  // 获取旧版本号
  const oldVersion = JSON.parse(localStorage.getItem(import.meta.env.VITE_STORAGE_OLD_KEY) || "null");

  return {
    oldKey: getStorageKey(oldVersion),
    key: getStorageKey(__VITE_VERSION__),
    versionKey: import.meta.env.VITE_STORAGE_OLD_KEY
  };
};

/**
 * @description 获取认证的 storage 键
 * @returns 认证的 storage 键
 */
export const getStorageKey = (key: string) => {
  return `${import.meta.env.VITE_STORAGE_KEY}_${key}`;
};

/**
 * @description 深拷贝
 * @param obj 要深拷贝的对象
 * @returns 深拷贝后的对象
 */
export const deepClone = <T>(obj: T, cache = new WeakMap<object, unknown>()): T => {
  if (obj === null || typeof obj !== "object") return obj;

  if (cache.has(obj)) return cache.get(obj) as T;

  // 从第 8 位切到倒数第 1 位："[object Date]" -> "Date"
  const tag = Object.prototype.toString.call(obj).slice(8, -1);

  switch (tag) {
    case "Date":
      return new Date((obj as unknown as Date).getTime()) as T;

    case "RegExp": {
      const re = obj as unknown as RegExp;
      const copy = new RegExp(re.source, re.flags);
      copy.lastIndex = re.lastIndex;
      return copy as T;
    }

    case "Array": {
      const src = obj as unknown as unknown[];
      const out: unknown[] = new Array(src.length);
      cache.set(obj, out);
      for (let i = 0; i < src.length; i++) out[i] = deepClone(src[i], cache);
      return out as T;
    }

    case "Map": {
      const src = obj as unknown as Map<unknown, unknown>;
      const out = new Map<unknown, unknown>();
      cache.set(obj, out);
      // key 保持原引用，只克隆 value
      src.forEach((v, k) => out.set(k, deepClone(v, cache)));
      return out as T;
    }

    case "Set": {
      const src = obj as unknown as Set<unknown>;
      const out = new Set<unknown>();
      cache.set(obj, out);
      src.forEach((v) => out.add(deepClone(v, cache)));
      return out as T;
    }

    case "Object": {
      const src = obj as Record<PropertyKey, unknown>;
      const out = Object.create(Object.getPrototypeOf(src));
      cache.set(obj, out);
      for (const key of Reflect.ownKeys(src)) {
        out[key] = deepClone(src[key], cache);
      }
      return out as T;
    }

    default:
      // Symbol、Promise、WeakMap、TypedArray、DOM 等无法安全复制，返回原引用
      return obj;
  }
};

/**
 * @description 遍历树返回某个字段的数组
 * @param { array } tree 树结构
 * @returns 遍历树返回某个字段的数组
 */
export const traverseTree = <T, L = string>(tree: T, resultField: string = "id"): L[] => {
  if (!Array.isArray(tree)) return [];

  const result: L[] = [];
  tree.forEach((node) => {
    if (node.children && node.children.length) {
      const values = traverseTree<T, L>(node.children, resultField);
      result.push(...values);
    }

    result.push(node[resultField]);
  });

  return result;
};

export const isValue = (value: unknown) => {
  return value !== undefined && value !== null && value !== "";
};

interface GetTreeNodeNodeType<T> {
  id: number;
  children?: T[];
}

export const getTreeNode = <T extends GetTreeNodeNodeType<T>>(tree: GetTreeNodeNodeType<T>[], id: number): GetTreeNodeNodeType<T> | undefined => {
  for (const node of tree) {
    if (node.id === id) {
      return node;
    }

    if (node.children && node.children.length) {
      const _node = getTreeNode(node.children, id);
      if (_node) return _node;
    }
  }
};
