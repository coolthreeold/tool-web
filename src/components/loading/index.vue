<template>
  <div class="logo-loading" :style="wrapperStyle">
    <div class="logo-wrap">
      <Logo :size="props.size" :float-duration="props.floatDuration" :ring-duration="props.ringDuration" v-bind="$attrs" />
    </div>
    <div v-if="!!props.name" class="brand-name">{{ props.name }}</div>
    <div v-if="!!props.subText" class="brand-sub">{{ props.subText }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { Logo } from "@/components/index.ts";

defineOptions({
  name: "Loading"
});

interface Props {
  size?: number;
  name?: string;
  subText?: string;
  floatDuration?: number;
  ringDuration?: number;
}

const props = withDefaults(defineProps<Props>(), {
  size: 96,
  name: "",
  subText: "",
  floatDuration: 1.8,
  ringDuration: 1.4
});

const wrapperStyle = computed(() => {
  return {
    "--base-size": `${props.size}px`,
    "--float-duration": `${props.floatDuration}s`,
    "--ring-duration": `${props.ringDuration}s`
  };
});
</script>

<style scoped>
.logo-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.logo-wrap {
  --base-size: 96px;
  --float-duration: 1.8s;
  --ring-duration: 1.4s;
  position: relative;
  width: var(--base-size);
  height: var(--base-size);
  display: flex;
  align-items: center;
  justify-content: center;

  &::before {
    content: "";
    position: absolute;
    inset: calc(var(--base-size) * -0.04);
    border-radius: calc(var(--base-size) * 0.29);
    background: conic-gradient(#4f6ef7, #7c5cf0 35%, #22d3ee 70%, transparent);
    -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px));
    mask: radial-gradient(farthest-side, transparent calc(100% - 3px), #000 calc(100% - 2px));
    animation: ringSpin var(--ring-duration) linear infinite;
  }
}

.logo-badge span {
  color: #fff;
  font-size: calc(var(--base-size) * 0.23);
  font-weight: 700;
  font-family: "Fira Code", monospace;
  letter-spacing: -1px;
}

.brand-name {
  margin-top: calc(var(--base-size) * 0.27);
  font-size: calc(var(--base-size) * 0.19);
  font-weight: 600;
  letter-spacing: 2px;
  color: rgb(51 54 57 / 85%);
}

.brand-sub {
  margin-top: 6px;
  font-size: calc(var(--base-size) * 0.13);
  letter-spacing: 3px;
  color: rgb(51 54 57 / 40%);
}

:deep(.dark) .brand-name {
  color: rgb(255 255 255 / 85%);
}

:deep(.dark) .brand-sub {
  color: rgb(255 255 255 / 40%);
}
</style>
