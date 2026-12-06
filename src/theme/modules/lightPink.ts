import { type ThemeModule, ThemeModuleMaps } from "./types.ts";

export default {
  name: "玫品红",
  key: ThemeModuleMaps["light-pink"],
  light: {
    color: "#EB2F96",
    baseColor: "#f5f7fa",
    primary: { color: "#EB2F96", colorHover: "#F759AB", colorPressed: "#C41D7F", colorSuppl: "#F759AB" },
    warning: { color: "#FAAD14", colorHover: "#FFC53D", colorPressed: "#D48806", colorSuppl: "#FFC53D" },
    success: { color: "#52C41A", colorHover: "#73D13D", colorPressed: "#389E0D", colorSuppl: "#73D13D" },
    error: { color: "#FF4D4F", colorHover: "#FF7875", colorPressed: "#D9363E", colorSuppl: "#FF7875" }
  },
  dark: {
    color: "#F759AB",
    baseColor: "#1d1d21",
    primary: { color: "#F759AB", colorHover: "#FF85C0", colorPressed: "#EB2F96", colorSuppl: "#F759AB" },
    warning: { color: "#FFC53D", colorHover: "#FFD666", colorPressed: "#FAAD14", colorSuppl: "#FFC53D" },
    success: { color: "#73D13D", colorHover: "#95DE64", colorPressed: "#52C41A", colorSuppl: "#73D13D" },
    error: { color: "#FF7875", colorHover: "#FFA39E", colorPressed: "#FF4D4F", colorSuppl: "#FF7875" }
  }
} as ThemeModule;
