<!--
 * @FileDescription: 账号密码登录
-->
<template>
  <div class="password-login">
    <CustomForm ref="customFormRef" v-model="formState" :columns="columns" :rules="rules" :show-label="false" />

    <NButton secondary strong type="primary" @click="handleLogin">登录</NButton>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { CustomForm } from "@/components/index.ts";
import { CustomFormColumnType, type CustomFormColumn } from "@/components/index.ts";
import { useAuth } from "@/store/modules/useAuth.ts";
import { type FormValidationError, NButton, useMessage } from "naive-ui";
import { login, type LoginParams } from "@/api/login/index.ts";
import { useRouter } from "vue-router";

defineOptions({
  name: "PasswordLogin"
});

const formState = ref<LoginParams>({
  username: "",
  password: ""
});

if (import.meta.env.VITE_NODE_ENV === "development") {
  formState.value.username = "admin";
  formState.value.password = "admin";
}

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
const message = useMessage();
const authStore = useAuth();
const router = useRouter();

const handleLogin = () => {
  customFormRef.value?.validate((error: Array<FormValidationError>) => {
    if (!error) {
      const { username, password } = formState.value;
      login({ username, password }).then((res) => {
        if (res.code === 200) {
          message.success("登录成功!");
          authStore.updateToken(res.data.accessToken);
          authStore.updateUserinfo(res.data.user);
          authStore.updatePermissions(res.data.permissions);
          authStore.updateIsSuperAdmin(res.data.isSuperAdmin);
          router.push("/");
        }
      });
    }
  });
};
</script>

<style scoped lang="scss">
.n-button {
  width: 100%;
}
</style>
