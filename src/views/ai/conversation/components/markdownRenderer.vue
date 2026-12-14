<script setup lang="ts">
import "github-markdown-css/github-markdown.css";
import "github-markdown-css/github-markdown-light.css";
import "github-markdown-css/github-markdown-dark.css";
import DOMPurify from "dompurify";
import MarkdownIt from "markdown-it";
import { onBeforeUnmount, ref, watch, computed } from "vue";
import { usePreference } from "@/store/modules/index.ts";

const props = withDefaults(
  defineProps<{
    content: string;
    /** 流式过程中不跑代码高亮，等结束再统一处理 */
    streaming?: boolean;
  }>(),
  { streaming: false }
);

const preference = usePreference();
const isDark = computed(() => preference.isDark);

const md = new MarkdownIt({ html: false, linkify: true, breaks: true });

// 链接统一加 noopener，防止 window.opener 被利用
DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (node.tagName === "A") {
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "noopener noreferrer nofollow");
  }
});

/**
 * 流式时把没闭合的代码围栏补齐。
 * 不补的话 markdown-it 会把 ```ts 当普通段落，先显示裸文本、闭合后跳成代码块，视觉上闪一下。
 */
function padFence(text: string) {
  const fences = text.match(/^```/gm);
  return fences && fences.length % 2 === 1 ? `${text}\n\`\`\`` : text;
}

function render(text: string) {
  const raw = md.render(padFence(text));
  return DOMPurify.sanitize(raw, {
    ALLOWED_TAGS: ["p", "br", "strong", "em", "del", "code", "pre", "ul", "ol", "li", "blockquote", "h1", "h2", "h3", "h4", "h5", "h6", "table", "thead", "tbody", "tr", "th", "td", "a", "img", "hr", "span", "div"],
    ALLOWED_ATTR: ["href", "src", "alt", "title", "class", "target", "rel"],
    FORBID_TAGS: ["style", "iframe", "form", "input", "button", "svg"],
    FORBID_ATTR: ["style", "onerror", "onclick", "onload"]
  });
}

const html = ref(render(props.content));

// rAF 合批：content 每变一次就全量 parse 是 O(n²)，2000 字以后明显卡顿
let dirty = false;
let rafId = 0;

watch(
  () => props.content,
  () => {
    if (dirty) return;
    dirty = true;
    rafId = requestAnimationFrame(() => {
      html.value = render(props.content);
      dirty = false;
    });
  }
);

onBeforeUnmount(() => cancelAnimationFrame(rafId));
</script>

<template>
  <div class="md-body markdown-body" :data-theme="isDark ? 'dark' : 'light'" v-html="html" />
</template>

<style scoped>
.md-body {
  font-size: 14px;
  line-height: 1.7;
  word-break: break-word;
}

.md-body.markdown-body {
  font-size: 14px;
  line-height: 1.7;
  background: transparent;
}

/* v-html 的内容拿不到 scoped 的 data-v 属性，样式必须用 :deep() 穿透 */
.md-body :deep(p) {
  margin: 0 0 10px;
}

.md-body :deep(p:last-child) {
  margin-bottom: 0;
}

.md-body :deep(pre) {
  margin: 10px 0;
  padding: 12px 14px;
  border-radius: 8px;
  overflow-x: auto;
  min-width: 0;
  flex-shrink: 0;
  color: var(--text-color-1);
  background-color: color-mix(in oklch, var(--primary-color) 20%, rgba(0, 0, 0, 0.005));
}

.md-body :deep(code) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
}

.md-body :deep(:not(pre) > code) {
  padding: 2px 5px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.06);
}

.md-body :deep(ul),
.md-body :deep(ol) {
  padding-left: 22px;
  margin: 8px 0;
}

.md-body :deep(blockquote) {
  margin: 10px 0;
  padding: 4px 12px;
  border-left: 3px solid rgba(0, 0, 0, 0.1);
  color: #666;
}

.md-body :deep(table) {
  border-collapse: collapse;
  margin: 10px 0;
}

.md-body :deep(th),
.md-body :deep(td) {
  border: 1px solid rgba(0, 0, 0, 0.1);
  padding: 6px 10px;
}

.md-body :deep(img) {
  max-width: 100%;
}

.md-body[data-theme="light"] {
  color: var(--n-text-color);
  background: transparent;

  & p {
    margin: 0 0 10px;
  }
  & pre {
    background: #f6f8fa;
  }
  & code {
    background: rgba(0, 0, 0, 0.06);
  }
  & a {
    color: var(--n-primary-color);
  }
  & blockquote {
    border-left-color: rgba(0, 0, 0, 0.1);
    color: #666;
  }
}

.md-body[data-theme="dark"] {
  & pre {
    background: #161b22;
  }
  & code {
    background: rgba(255, 255, 255, 0.08);
  }
  & blockquote {
    border-left-color: rgba(255, 255, 255, 0.15);
    color: #999;
  }
}
</style>
