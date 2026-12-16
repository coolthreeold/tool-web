<!--
 * @FileDescription: logo
-->
<template>
  <n-el v-show="showLogo" tag="div" :style="wrapperStyle" class="logo">
    <div v-show="props.showIcon" class="logo-icon">
      <span>&lt;/&gt;</span>
    </div>

    <div v-show="props.showTitle" class="logo__title">
      <h1 :style="{ fontSize: props.fontSize }">{{ props.title }}</h1>
    </div>
  </n-el>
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
  showIcon?: boolean;
  // 周期 s
  floatDuration?: number;
  fontSize?: string;
  showTitle?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  size: 40,
  floatDuration: 1.8,
  title: import.meta.env.VITE_APP_TITLE,
  fontSize: "32px",
  showIcon: true,
  showTitle: true
});

const wrapperStyle = computed(() => {
  return {
    "--base-size": `${props.size}px`
  };
});

const preference = usePreference();
const showLogo = computed(() => preference.preference.logo.show);
</script>

<style scoped lang="scss">
.logo {
  display: flex;
  align-items: center;
  cursor: default;
  overflow: hidden;

  .logo-icon {
    width: var(--base-size);
    height: var(--base-size);
    min-width: var(--base-size);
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
  }

  .logo__title {
    margin-left: 8px;
    font-size: 16px;
    font-weight: 700;
    line-height: normal;
    padding-top: 4px;
    animation: all 0.5s ease-in-out;
    white-space: nowrap;
    text-overflow: ellipsis;
    background: linear-gradient(90deg, #3b6ef5 0%, #7c5cf0 55%, #22d3ee 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    -webkit-text-fill-color: transparent;
  }
}
</style>
