import * as IonIcons from "@vicons/ionicons5";
import { NIcon, type IconProps } from "naive-ui";
import { h, type Component } from "vue";
const viewModules = import.meta.glob("/src/views/**/*.vue");

export const resolveView = (component: string) => {
  const key = `/src${component}.vue`; // /views/xxx/index.vue → /src/views/xxx/index.vue
  const loader = viewModules[key];

  if (!loader) {
    console.error(`[menu] 组件未找到: ${component}\n期望 key: ${key}`, "可用示例:", Object.keys(viewModules).slice(0, 5));

    return () => import("@/views/notFund/pageNotFund.vue");
  }

  return loader;
};

export const renderIcon = (name: string, option?: { size?: number; className?: string }) => {
  try {
    // const mod = await import(`~icons/ion/${name}`);
    const IconComp = (IonIcons as Record<string, unknown>)[name];
    if (!IconComp) return;

    // return h(IconComp, option);
    return h(NIcon, option, { default: () => h(IconComp) });
  } catch {
    return;
  }
};

export const filterIcons = (value: string, option?: IconProps) => {
  if (!value) return [];

  const icons = IonIcons as Record<string, Component>;
  const filter = Object.values(icons).filter((f) => (f.name || "").startsWith(value));

  return filter.map((icon) => {
    const label = () => {
      return h(
        "div",
        {
          style: { display: "flex", gap: "8px" }
        },
        [h(NIcon, option, { default: () => h(icon) }), h("span", {}, icon.name)]
      );
    };

    return {
      label,
      value: icon.name
    };
  });
};
