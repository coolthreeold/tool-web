<!--
 * @FileDescription: 手机号登录
-->
<template>
  <CustomForm ref="customFormRef" v-model="formState" :columns="columns" :rules="rules" :show-label="false">
    <template #virificationCode>
      <div class="virification-code">
        <NInput v-model="formState.virificationCode" placeholder="请输入短信验证码" />
        <n-button :disabled="disabledCode" @click="handleGetCode">{{ seconds }}</n-button>
      </div>
    </template>
  </CustomForm>

  <NButton type="info" ghost class="login-btn" @click="handleLogin">登录</NButton>
  <NButton ghost @click="handleBack">返回</NButton>
</template>

<script setup lang="ts">
import { ref, computed, toRefs } from "vue";
import { CustomForm, CustomFormColumnType, type CustomFormColumn } from "@/components/index.ts";
import { type FormValidationError } from "naive-ui";
import { usePreference } from "@/store/modules/usePreference.ts";

defineOptions({
  name: "RegisterLogin"
});

const emit = defineEmits(["back"]);

const formState = ref({
  username: "",
  password: "",
  virificationCode: ""
});

const preferenceStore = usePreference();
const { app } = toRefs(preferenceStore.preference);
const seconds = computed(() => {
  return app.value.virificationSeconds === 0 ? "获取验证码" : `${app.value.virificationSeconds} s`;
});

const disabledCode = computed(() => {
  return app.value.virificationSeconds !== 0;
});

const columns = ref<CustomFormColumn[]>([
  {
    label: "手机号码",
    path: "username",
    inputType: CustomFormColumnType.Input,
    props: {
      placeholder: "请输入手机号码"
    }
  },
  {
    path: "virificationCode",
    inputType: CustomFormColumnType.Slot
  }
]);

const rules = ref({
  username: {
    required: true,
    trigger: ["input"],
    message: "请输入手机号"
  },
  virificationCode: {
    required: true,
    trigger: ["input"],
    message: "请输入短信验证码"
  },
  agree: {
    required: true,
    trigger: ["change"],
    message: "请同意XXX隐私政策"
  }
});

const customFormRef = ref();
// 如果验证码倒计时间不为0，说明验证码倒计时未结束
if (preferenceStore.preference.app.virificationSeconds !== 0) preferenceStore.virificationCodeCountDown();

const handleLogin = () => {
  customFormRef.value?.validate((error: Array<FormValidationError>) => {
    if (!error) {
      console.log("登录成功");
      return;
    }
  });
};

const handleGetCode = () => {
  preferenceStore.virificationCodeCountDown();
};

const handleBack = () => {
  emit("back");
};
</script>

<style scoped lang="scss">
.n-button {
  width: 100%;
}

.login-btn {
  margin-bottom: 12px;
}

.virification-code {
  width: 100%;
  display: flex;
  column-gap: 12px;

  .n-input {
    flex: 1;
  }

  .n-button {
    width: 100px;
  }
}
</style>
