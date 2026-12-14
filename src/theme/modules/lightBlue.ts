import { type ThemeModule, ThemeModuleMaps } from "./types.ts";

export default {
  name: "科技蓝",
  key: ThemeModuleMaps["light-blue"],
  light: {
    color: "#409EFF",
    baseColor: "#f2f3f5",
    primary: { color: "#409EFF", colorHover: "#79BBFF", colorPressed: "#337ECC", colorSuppl: "#79BBFF" },
    warning: { color: "#E6A23C", colorHover: "#EEBE77", colorPressed: "#B88230", colorSuppl: "#EEBE77" },
    success: { color: "#67C23A", colorHover: "#95D475", colorPressed: "#529B2E", colorSuppl: "#95D475" },
    error: { color: "#F56C6C", colorHover: "#F89898", colorPressed: "#C45656", colorSuppl: "#F89898" }
  },
  dark: {
    color: "#79BBFF",
    baseColor: "#17171a",
    primary: { color: "#79BBFF", colorHover: "#A0CFFF", colorPressed: "#409EFF", colorSuppl: "#66B1FF" },
    warning: { color: "#EEBE77", colorHover: "#F3D19E", colorPressed: "#E6A23C", colorSuppl: "#EBB563" },
    success: { color: "#95D475", colorHover: "#B3E19D", colorPressed: "#67C23A", colorSuppl: "#85CE61" },
    error: { color: "#F89898", colorHover: "#FAB6B6", colorPressed: "#F56C6C", colorSuppl: "#F78989" }
  }
} as ThemeModule;
