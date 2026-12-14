import { darkTheme, lightTheme } from "naive-ui";
import { ThemeMode, preferenceLocalStorage } from "@/preference/index.ts";
let injected = false;
let loadingStyleEl: HTMLStyleElement | null = null;
let loadingDomEl: HTMLElement | null = null;

/** 从 loading.html 远程加载并注入 */
export async function injectGlobalLoading() {
  if (injected) return;
  try {
    const base = import.meta.env.VITE_BASE_URL;
    const res = await fetch(`${base}/loading.html`);
    if (!res.ok) throw new Error("loading.html 获取失败");
    const htmlText = await res.text();

    const temp = document.createElement("div");
    temp.innerHTML = htmlText;

    let color1 = "",
      color2 = "";
    const preferenceHistory = preferenceLocalStorage.getPreferenceStorage(true);
    if (preferenceHistory && preferenceHistory.theme.themeMode === ThemeMode.dark) {
      color1 = darkTheme.common.baseColor;
      color2 = darkTheme.Button?.common?.textColor2 as string;
    } else {
      color1 = lightTheme.common.baseColor;
      color2 = lightTheme.Button?.common?.textColor2 as string;
    }
    // 提取 style
    const styleNode = temp.querySelector('style[data-app-loading="inject-css"]');
    if (styleNode) {
      loadingStyleEl = document.createElement("style");
      loadingStyleEl.dataset.appLoading = "inject-css";
      loadingStyleEl.textContent = styleNode.textContent;
      document.head.appendChild(loadingStyleEl);
    }

    // 提取 loading 根节点
    const loadingNode = temp.querySelector("#__app-loading__");
    if (loadingNode && loadingNode instanceof HTMLElement) {
      loadingDomEl = loadingNode;
      loadingNode.style = `background: ${color1};color: ${color2};--custom-color: ${color2}`;
      document.body.appendChild(loadingDomEl);
    }

    injected = true;
  } catch (err) {
    console.error("inject loading error:", err);
  }
}

/** 淡出，动画结束后销毁注入的样式 + DOM */
export function unmountGlobalLoading() {
  if (!injected || !loadingDomEl) return;
  if (loadingDomEl.dataset.removing === "1") return;

  loadingDomEl.dataset.removing = "1";
  loadingDomEl.classList.add("hidden");

  const clean = () => {
    loadingDomEl?.remove();
    loadingStyleEl?.remove();
    loadingDomEl = null;
    loadingStyleEl = null;
  };

  loadingDomEl.addEventListener("transitionend", clean, { once: true });
  setTimeout(clean, 1000);
}
