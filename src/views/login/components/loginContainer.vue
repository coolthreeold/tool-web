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
</script>

<style scoped lang="scss">
.login-container {
  width: 436px;
  margin: auto;
  border-radius: 12px;
  box-shadow: 0 20px 40px rgba(31, 45, 61, 0.14);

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
