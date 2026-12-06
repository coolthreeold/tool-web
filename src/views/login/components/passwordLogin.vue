<!--
 * @FileDescription: 账号密码登录
-->
<template>
  <div class="password-login">
    <CustomForm ref="customFormRef" v-model="formState" :columns="columns" :rules="rules" :show-label="false" />

    <NButton type="primary" @click="handleLogin">登录</NButton>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { CustomForm } from "@/components/index.ts";
import { CustomFormColumnType, type CustomFormColumn } from "@/components/index.ts";
import { type FormValidationError } from "naive-ui";

defineOptions({
  name: "PasswordLogin"
});

const formState = ref({
  username: "",
  password: ""
});

const columns = ref<CustomFormColumn[]>([
  {
    label: "用户名",
    path: "username",
    inputType: CustomFormColumnType.Input,
    props: {
      placeholder: "请输入用户名"
    }
  },
  {
    label: "密码",
    path: "password",
    inputType: CustomFormColumnType.Input,
    props: {
      placeholder: "请输入密码",
      type: "password",
      showPasswordOn: "click"
    }
  },
  {
    label: "记住我",
    path: "rememberMe",
    inputType: CustomFormColumnType.Checkbox,
    props: {
      options: [
        {
          label: "记住我",
          value: "rememberMe"
        }
      ]
    }
  }
]);

const rules = ref({
  username: {
    required: true,
    trigger: ["input"],
    message: "请输入用户名"
  },
  password: {
    required: true,
    trigger: ["input"],
    message: "请输入密码"
  }
});

const customFormRef = ref();
let level = ref(0);
const handleLogin = () => {
  level.value += 1;
  customFormRef.value?.validate((error: Array<FormValidationError>) => {
    if (!error) {
      console.log("登录成功");
      return;
    }
  });
};
</script>

<style scoped lang="scss">
.n-button {
  width: 100%;
}
</style>
