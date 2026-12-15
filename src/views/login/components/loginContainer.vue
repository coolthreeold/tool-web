<!--
 * @FileDescription: 该文件的描述信息
-->
<template>
  <Transition name="slide-x" mode="out-in">
    <NCard :key="props.loginMethod" class="login-container">
      <h1 class="login-container__title">{{ props.loginTitle }}</h1>
      <!-- 账号密码登录 -->
      <slot />

      <div v-show="props.loginMethod === 'password'" class="login-method">
        <!-- <n-button @click="emit('loginMethod', 'phone')">手机登录</n-button> -->
        <n-button class="login-way">
          <n-ellipsis style="flex: 1;">手机登录(暂未开放)</n-ellipsis>
        </n-button>
        <n-button class="login-way">
          <n-ellipsis>二维码登录(暂未开放)</n-ellipsis>
        </n-button>
        <!-- <n-button @click="emit('loginMethod', 'wx')">二维码登录</n-button> -->
        <n-button @click="emit('loginMethod', 'register')">注册</n-button>
      </div>
    </NCard>
  </Transition>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";

defineOptions({
  name: "LoginContainer"
});

interface LoginContainerProps {
  loginTitle: string;
  loginMethod?: string;
}

const props = withDefaults(defineProps<LoginContainerProps>(), {
  loginMethod: ""
});

const emit = defineEmits(["loginMethod"]);

const refresh = ref(true);
watch(
  () => props.loginMethod,
  () => {
    refresh.value = false;

    setTimeout(() => {
      refresh.value = true;
    }, 100);
  }
);
</script>

<style scoped lang="scss">
.login-container {
  width: 436px;
  margin: auto;
  // box-shadow: 0 0 12px var(--n-color);
  border-radius: 6px;
  box-shadow: 2px 2px 10px rgba(0, 0, 0, 0.2);

  .login-container__title {
    color: var(--n-text-color);
    padding: 20px 0 30px;
    text-align: center;
  }

  .login-method {
    margin-top: 24px;
    display: flex;
    column-gap: 12px;
    justify-content: space-between;

    .n-button {
      flex: 1;
    }
  }
}

@media screen and (max-width: 500px) {
  .login-way {
    width: 100px;
  }
}
</style>
