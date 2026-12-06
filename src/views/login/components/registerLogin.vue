<!--
 * @FileDescription: 注册
-->
<template>
  <div class="register-login">
    <CustomForm ref="customFormRef" v-model="formState" :columns="columns" :rules="rules" :show-label="false" />

    <NButton type="info" ghost @click="handleLogin">注册</NButton>
    <NButton class="login-btn" @click="handleBack">返回登录</NButton>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { CustomForm, CustomFormColumnType, type CustomFormColumn } from "@/components/index.ts";
import type { FormItemRule, FormValidationError } from "naive-ui";

defineOptions({
  name: "RegisterLogin"
});

const emit = defineEmits(["back"]);

const formState = ref({
  username: "",
  password: "",
  replayPassword: "",
  agree: []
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
    label: "确认密码",
    path: "replayPassword",
    inputType: CustomFormColumnType.Input,
    props: {
      placeholder: "请确认密码",
      type: "password",
      showPasswordOn: "click"
    }
  },
  {
    path: "agree",
    inputType: CustomFormColumnType.Checkbox,
    props: {
      options: [
        {
          label: "我同意XXX隐私政策",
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
  },
  replayPassword: {
    required: true,
    trigger: ["input"],
    validator: (_: FormItemRule, value: string) => {
      return new Promise<void>((resolve, reject) => {
        if (!value || value.trim() === "") {
          reject("请输入确认密码");
        } else if (value !== formState.value.password) {
          reject("两次输入密码不一致");
        } else {
          resolve();
        }
      });
    }
  },
  agree: {
    required: true,
    trigger: ["input", "change"],
    message: "请同意XXX隐私政策",
    validator: (_: FormItemRule, value: string[]) => {
      return new Promise<void>((resolve, reject) => {
        console.log(!value || value.length === 0, value, formState.value.agree);

        if (!value || value.length === 0) {
          reject("请勾选XXX隐私政策");
        } else {
          resolve();
        }
      });
    }
  }
});

// const message = useMessage();
const customFormRef = ref();
const handleLogin = () => {
  console.log(formState.value);

  // if (!formState.value.agree) {
  //   message.warning("请勾选XXX隐私政策");
  //   return;
  // }

  customFormRef.value?.validate((error: Array<FormValidationError>) => {
    if (!error) {
      console.log("登录成功");
      return;
    }
  });
};

const handleBack = () => {
  emit("back");
};
</script>

<style scoped lang="scss">
.register-login {
  .n-button {
    width: 100%;
  }

  .login-btn {
    margin-top: 12px;
  }
}
</style>
