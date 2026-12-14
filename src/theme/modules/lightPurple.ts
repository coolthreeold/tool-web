import { type ThemeModule, ThemeModuleMaps } from "./types.ts";

export default {
  name: "紫罗兰",
  key: ThemeModuleMaps["light-purple"],
  light: {
    color: "#7166F0",
    baseColor: "#c8c5be",
    primary: { color: "#7166F0", colorHover: "#9E96F8", colorPressed: "#5042E0", colorSuppl: "#857BF4" },
    warning: { color: "#F59F0A", colorHover: "#FBBF24", colorPressed: "#CE8509", colorSuppl: "#F6AA28" },
    success: { color: "#10B77F", colorHover: "#34D399", colorPressed: "#0D9B6C", colorSuppl: "#12D393" },
    error: { color: "#F43E5C", colorHover: "#FB7185", colorPressed: "#E11D48", colorSuppl: "#F55B75" }
  },
  dark: {
    color: "#857BF4",
    baseColor: "#1d1d21",
    primary: { color: "#857BF4", colorHover: "#C4BFFC", colorPressed: "#7166F0", colorSuppl: "#9E96F8" },
    warning: { color: "#FBBF24", colorHover: "#FCD34D", colorPressed: "#F59F0A", colorSuppl: "#F6AA28" },
    success: { color: "#12D393", colorHover: "#6EE7B7", colorPressed: "#10B77F", colorSuppl: "#34D399" },
    error: { color: "#FB7185", colorHover: "#FDA4AF", colorPressed: "#F43E5C", colorSuppl: "#F55B75" }
  }
} as ThemeModule;
