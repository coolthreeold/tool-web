<!--
 * @FileDescription: 该文件的描述信息
-->
<template>
  <n-layout-footer class="footer-container">
    <div :style="aStyle" class="footer-content">
      <a href="http://dengtao.xin/tool/#/" title="点击跳转 http://dengtao.xin/tool/#/" target="_blank">DT</a>
    </div>
  </n-layout-footer>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { usePreference } from "@/store/modules/usePreference.ts";

defineOptions({
  name: "FooterContainer"
});

const preferenceStore = usePreference();
const aStyle = computed(() => {
  return {
    color: preferenceStore.themeOverrides?.common?.primaryColor
  };
});
</script>

<style scoped lang="scss">
.footer-container {
  width: 100%;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;

  a {
    list-style: none;
    text-decoration: none;
    color: inherit;
  }
}
</style>
