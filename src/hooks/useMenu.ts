import { HomeOutline, SettingsOutline, PersonOutline, PeopleOutline } from "@vicons/ionicons5";
import { h, toRefs, computed, type Component } from "vue";
import { type RouteRecordRaw } from "vue-router";
import { NIcon, type MenuOption } from "naive-ui";
import { RouterLink } from "vue-router";
import { whiteRoutes } from "@/router/index.ts";
import { usePreference } from "@/store/modules/usePreference.ts";

const iconMaps: Record<string, Component> = {
  SettingsOutline,
  HomeOutline,
  PersonOutline,
  PeopleOutline,
};

const menuLoop = (routes: RouteRecordRaw[]): MenuOption[] => {
  return routes.map(route => {
    const icon = iconMaps[route.meta?.icon as string];

    return {
      label: route.meta?.title as string || "",
      icon: icon ? () => h(NIcon, { class: "menu-icon-hover" }, { default: () => h(icon) }) : undefined,
      key: route.path,
      children: route.children ? menuLoop(route.children) : undefined,
    };
  });
};

export const useMenu = () => {
  const menus = computed(() => {
    return menuLoop(whiteRoutes);
  });

  const iconMenus = computed(() => {
    const list = menus.value.filter(menu => {
      return menu.icon !== undefined;
    });

    return list.map(menu => {
      const find = menus.value.find(item => item.key === menu.key);

      return {
        ...menu,
        label: find?.children?.length ? menu.label : () => renderLabel(menu),
        children: undefined,
      };
    });
  });

  const preferenceStore = usePreference();
  const { preference } = toRefs(preferenceStore);
  const siderBar = computed(() => {
    return preference.value.siderBar;
  });

  const renderLabel = (menu: MenuOption) => {
    return  h(RouterLink, { to: menu.key as string }, { default: () => menu.label as string || "" });
  };

  return {
    iconMenus,
    menus,
    siderBar,
    preference,
    renderLabel,
  };
};