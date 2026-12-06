<!--
 * @FileDescription: 微信二维码登录
-->
<template>
  <n-flex vertical class="wx-login" align="center">
    <n-qr-code :size="176" :value="loginUrl" style="width: 200px; height: 200px" />

    <n-button @click="handleLogin">返回登录</n-button>
  </n-flex>
</template>

<script setup lang="ts">
import { ref } from "vue";

defineOptions({
  name: "WxLogin"
});

const emit = defineEmits(["back"]);
const loginUrl = ref("123");

const handleLogin = () => {
  emit("back");
};
</script>

<style scoped lang="scss">
.wx-login {
  .n-qr-code {
    margin-bottom: 12px;
  }

  .n-button {
    width: 100%;
  }
}
</style>
