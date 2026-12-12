declare interface RESULT<T> {
  code: number;
  msg: string;
  data: T;
}

declare type PROMISE_RESULT_TYPE<T> = Promise<RESULT<T>>;

declare interface USER_INFO {
  id: number;
  username: string;
  email: string;
  phone: string;
  role: string;
  avatar: string;
  nickname: string;
  create_time: string;
  update_time: string;
}

declare interface MENU_ITEM {
  [key: string] : unknown;
  id: number;
  // 菜单编码
  code: string;
  // 菜单名称
  name: string;
  // 菜单标题
  title: string;
  // 菜单类型
  type: string;
  // 路由路径
  path: string;
  // 图标
  icon: string;
  // 序号
  sort: number;
  // 元信息
  meta: string;
  // 父级菜单ID
  parentId: number;
  // 页面路径
  component: string;
  // 子菜单
  children?: MENU_ITEM[];
}

declare type MENU_ITEM_TYPE = MENU_ITEM;