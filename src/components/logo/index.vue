<!--
 * @FileDescription: logo
-->
<template>
  <div v-show="showLogo" :style="wrapperStyle" class="logo">
    <div class="logo-icon">
      <span>&lt;/&gt;</span>
    </div>

    <div v-show="showTitle" class="logo__title">
      <h1>{{ props.title }}</h1>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { usePreference } from "@/store/modules/usePreference.ts";

defineOptions({
  name: "Logo"
});

interface Props {
  title?: string;
  size?: number;
  showSub?: boolean;
  // 周期 s
  floatDuration?: number;
  // 上浮 px
  floatY?: number;
  // 最小缩放
  floatScale?: number;
}

const props = withDefaults(defineProps<Props>(), {
  size: 96,
  floatDuration: 1.8,
  floatY: 6,
  floatScale: 0.96,
  title: import.meta.env.VITE_APP_TITLE
});

const wrapperStyle = computed(() => {
  return {
    "--base-size": `${props.size}px`,
    "--float-duration": `${props.floatDuration}s`,
    "--float-y": `${props.floatY}px`,
    "--float-scale": props.floatScale
  };
});

const preference = usePreference();
const showLogo = computed(() => preference.preference.logo.show);
const showTitle = computed(() => preference.preference.logo.showText);
</script>

<style scoped lang="scss">
.logo {
  display: flex;
  align-items: center;
  cursor: default;

  .logo-icon {
    width: calc(var(--base-size) * 0.7);
    height: calc(var(--base-size) * 0.7);
    font-family: "Fira Code", monospace;
    -webkit-text-stroke-width: 1px;
    -webkit-text-stroke-color: var(--n-text-color);
    border-radius: calc(var(--base-size) * 0.21);
    background: linear-gradient(135deg, #3b6ef5 0%, #7c5cf0 55%, #22d3ee 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow:
      0 8px 18px rgba(79, 110, 247, 0.35),
      inset 0 1px 0 rgba(255, 255, 255, 0.4);
    animation: logoFloat var(--float-duration) ease-in-out infinite;
  }

  .logo__title {
    margin-left: 8px;
    font-size: 16px;
    font-weight: 700;
    line-height: normal;
    color: var(--n-text-color);
  }
}

@keyframes ringSpin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes logoFloat {
  0%,
  100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(var(--float-y)) scale(var(--float-scale));
  }
}
</style>
