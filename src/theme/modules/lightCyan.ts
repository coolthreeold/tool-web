import { type ThemeModule, ThemeModuleMaps } from "./types.ts";

export default {
  name: "极光青",
  key: ThemeModuleMaps["light-cyan"],
  light: {
    color: "#13C2C2",
    baseColor: "#c8c5be",
    primary: { color: "#13C2C2", colorHover: "#36CFC9", colorPressed: "#08979C", colorSuppl: "#5CDBD3" },
    warning: { color: "#FA8C16", colorHover: "#FFA940", colorPressed: "#D46B08", colorSuppl: "#FFA940" },
    success: { color: "#52C41A", colorHover: "#73D13D", colorPressed: "#389E0D", colorSuppl: "#73D13D" },
    error: { color: "#F5222D", colorHover: "#FF4D4F", colorPressed: "#CF1322", colorSuppl: "#FF4D4F" }
  },
  dark: {
    color: "#36CFC9",
    baseColor: "#1d1d21",
    primary: { color: "#36CFC9", colorHover: "#87E8DE", colorPressed: "#13C2C2", colorSuppl: "#5CDBD3" },
    warning: { color: "#FFA940", colorHover: "#FFC069", colorPressed: "#FA8C16", colorSuppl: "#FFA940" },
    success: { color: "#73D13D", colorHover: "#95DE64", colorPressed: "#52C41A", colorSuppl: "#73D13D" },
    error: { color: "#FF4D4F", colorHover: "#FF7875", colorPressed: "#F5222D", colorSuppl: "#FF4D4F" }
  }
} as ThemeModule;
