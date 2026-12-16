import lightBlue from "./modules/lightBlue.ts";
import lightOrange from "./modules/lightOrange.ts";
import lightPink from "./modules/lightPink.ts";
import lightPurple from "./modules/lightPurple.ts";
import lightCyan from "./modules/lightCyan.ts";
import lightTwilightPurple from "./modules/lightTwilightPurple.ts";
import { ThemeModuleMaps, type ThemeModuleMapKey } from "./modules/types.ts";
import { type ThemeModeType } from "@/preference/index.ts";

export const themeMaps = {
  [ThemeModuleMaps["light-blue"]]: lightBlue,
  [ThemeModuleMaps["light-orange"]]: lightOrange,
  [ThemeModuleMaps["light-pink"]]: lightPink,
  [ThemeModuleMaps["light-purple"]]: lightPurple,
  [ThemeModuleMaps["light-cyan"]]: lightCyan,
  [ThemeModuleMaps["light-twilight-purple"]]: lightTwilightPurple
};

export type ComponentSize = "small" | "medium" | "large";

interface Common {
  [key: string]: string;
}

type ThemeOverrideCommon = {
  common?: Common;
};

export type ThemeOverrides = {
  [key: string]: ThemeOverrideCommon;
};

const keys = ["AutoComplete", "Button", "Card", "Cascader", "Checkbox", "ColorPicker", "DataTable", "DatePicker", "Descriptions", "Dialog", "Dropdown", "DynamicInput", "DynamicTags", "Empty", "Form", "Input", "InputNumber", "InputOtp", "Mention", "Pagination", "Popselect", "Radio", "Rate", "Result", "Select", "Skeleton", "Space", "Switch", "Table", "Tabs", "Tag", "TimePicker", "Transfer", "Tree", "TreeSelect"];

export const transitionOverrides = (themeModuleKey: ThemeModuleMapKey, themeMode: ThemeModeType): ThemeOverrideCommon => {
  const { primary, warning, success, error, baseColor } = themeMaps[ThemeModuleMaps[themeModuleKey]][themeMode];

  return {
    common: {
      baseColor: baseColor,
      primaryColor: primary.color,
      primaryColorHover: primary.colorHover,
      primaryColorPressed: primary.colorPressed,
      primaryColorSuppl: primary.colorSuppl,
      warningColor: warning.color,
      warningColorHover: warning.colorHover,
      warningColorPressed: warning.colorPressed,
      warningColorSuppl: warning.colorSuppl,
      successColor: success.color,
      successColorHover: success.colorHover,
      successColorPressed: success.colorPressed,
      successColorSuppl: success.colorSuppl,
      errorColor: error.color,
      errorColorHover: error.colorHover,
      errorColorPressed: error.colorPressed,
      errorColorSuppl: error.colorSuppl
    }
  };
};

export const setThemeOverrides = (themeModuleKey: ThemeModuleMapKey, themeMode: ThemeModeType): ThemeOverrides => {
  const overrides = transitionOverrides(themeModuleKey, themeMode);
  const themeOverrides: ThemeOverrides = {};

  keys.forEach((key) => {
    themeOverrides[key] = overrides;
  });

  themeOverrides.common = overrides.common!;

  return themeOverrides;
};

export const setComponentOptions = (componentSize: ComponentSize) => {
  return keys.reduce(
    (prev, cur) => {
      prev[cur] = {
        size: componentSize
      };

      return prev;
    },
    {} as { [key: string]: { size: ComponentSize } }
  );
};
