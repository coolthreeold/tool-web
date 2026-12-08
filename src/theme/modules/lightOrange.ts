import { type ThemeModule, ThemeModuleMaps } from "./types.ts";

export default {
  name: "落日橙",
  key: ThemeModuleMaps["light-orange"],
  light: {
    color: "#FA8C16",
    baseColor: "#c8c5be",
    primary: { color: "#FA8C16", colorHover: "#FFA940", colorPressed: "#D46B08", colorSuppl: "#FFA940" },
    warning: { color: "#FADB14", colorHover: "#FFE58F", colorPressed: "#D4B106", colorSuppl: "#FFE58F" },
    success: { color: "#52C41A", colorHover: "#73D13D", colorPressed: "#389E0D", colorSuppl: "#73D13D" },
    error: { color: "#F5222D", colorHover: "#FF4D4F", colorPressed: "#CF1322", colorSuppl: "#FF4D4F" }
  },
  dark: {
    color: "#FFA940",
    baseColor: "#1d1d21",
    primary: { color: "#FFA940", colorHover: "#FFC069", colorPressed: "#FA8C16", colorSuppl: "#FFA940" },
    warning: { color: "#FFE58F", colorHover: "#FFF1B8", colorPressed: "#FADB14", colorSuppl: "#FFE58F" },
    success: { color: "#73D13D", colorHover: "#95DE64", colorPressed: "#52C41A", colorSuppl: "#73D13D" },
    error: { color: "#FF4D4F", colorHover: "#FF7875", colorPressed: "#F5222D", colorSuppl: "#FF4D4F" }
  }
} as ThemeModule;
