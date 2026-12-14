import { ThemeModuleMaps, type ThemeModule } from "./types.ts";

export default {
  name: "暮光紫",
  key: ThemeModuleMaps["light-twilight-purple"],
  light: {
    color: "#722ED1",
    baseColor: "#c8c5be",
    primary: { color: "#722ED1", colorHover: "#9254DE", colorPressed: "#531DAB", colorSuppl: "#B37FEB" },
    warning: { color: "#FA8C16", colorHover: "#FFA940", colorPressed: "#D46B08", colorSuppl: "#FFA940" },
    success: { color: "#52C41A", colorHover: "#73D13D", colorPressed: "#389E0D", colorSuppl: "#73D13D" },
    error: { color: "#F5222D", colorHover: "#FF4D4F", colorPressed: "#CF1322", colorSuppl: "#FF4D4F" }
  },
  dark: {
    color: "#9254DE",
    baseColor: "#1d1d21",
    primary: { color: "#9254DE", colorHover: "#B37FEB", colorPressed: "#722ED1", colorSuppl: "#D3ADF7" },
    warning: { color: "#FFA940", colorHover: "#FFC069", colorPressed: "#FA8C16", colorSuppl: "#FFA940" },
    success: { color: "#73D13D", colorHover: "#95DE64", colorPressed: "#52C41A", colorSuppl: "#73D13D" },
    error: { color: "#FF4D4F", colorHover: "#FF7875", colorPressed: "#F5222D", colorSuppl: "#FF4D4F" }
  }
} as ThemeModule;
