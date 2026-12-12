export interface MenuCreateParams {
  id?: number;
  title: string;
  code: string;
  name: string;
  path: string;
  component: string;
  parentId: number;
  icon?: string;
  sort?: number;
  meta?: string;
}

export type MenuCreateType = (params: MenuCreateParams) => PROMISE_RESULT_TYPE<MENU_ITEM>;

export type DragbleMenuType = Pick<MenuCreateParams, "id" | "sort">;
export interface DragbleMenuParams {
  menus: DragbleMenuType[];
};
