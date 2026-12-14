import instance from "@/utils/HttpRequest.ts";
import type { MenuCreateType, MenuCreateParams, DragbleMenuParams } from "./type.ts";

export const create: MenuCreateType = (params) => {
  return instance.post("/menu/create", params);
};

export const update = (params: MenuCreateParams) => {
  return instance.post<MENU_ITEM, MenuCreateParams>("/menu/update", params);
};

export const query = () => {
  return instance.get<{ menus: MENU_ITEM[] }>("/menu/query");
};

export const deleteMenu = (id: number) => {
  return instance.delete<true>(`/menu/delete/${id}`);
};

// 节点拖拽
export const dragbleMenu = (params: DragbleMenuParams) => {
  return instance.post<boolean, DragbleMenuParams>("/menu/dragbleMenu", params);
};
