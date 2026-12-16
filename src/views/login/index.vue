<!--
 * @FileDescription: 登录页
-->
<template>
  <div class="login" :class="{ 'is-dark': preferenceStore.isDark }">
    <div class="login-bg" aria-hidden="true">
      <span class="login-bg__grid"></span>
      <span class="login-bg__orb login-bg__orb--1"></span>
      <span class="login-bg__orb login-bg__orb--2"></span>
      <span class="login-bg__orb login-bg__orb--3"></span>
    </div>

    <Logo />
    <SwitchSetting />

    <Transition name="scale-fade" appear>
      <n-el tag="div" class="login-inner">
        <h1 class="login-inner__title">DT 的个人网站</h1>
        <h2 class="login-inner__subtitle">Vue3 + TypeScript + NaiveUI</h2>
      </n-el>
    </Transition>

    <div class="login-card">
      <LoginContainer :login-title="loginTitle" :login-method="loginMethod" @login-method="loginMethod = $event">
        <component :is="components[loginMethod]" @back="handleBack" />
      </LoginContainer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import LoginContainer from "./components/loginContainer.vue";
import PasswordLogin from "./components/passwordLogin.vue";
import RegisterLogin from "./components/registerLogin.vue";
import PhoneLogin from "./components/phoneLogin.vue";
import WxLogin from "./components/wxLogin.vue";
import { SwitchSetting, Logo } from "@/components/index.ts";
import { usePreference } from "@/store/modules/usePreference.ts";

defineOptions({
  name: "Login"
});

const preferenceStore = usePreference();

// password(账号密码) | register(注册) | phone(手机号) | wx(微信二维码)
type LoginMethod = "password" | "register" | "phone" | "wx";
const loginMethod = ref<LoginMethod>("password");
const components = {
  password: PasswordLogin,
  register: RegisterLogin,
  phone: PhoneLogin,
  wx: WxLogin
};

const loginTitle = computed(() => {
  switch (loginMethod.value) {
    case "phone":
      return "手机号登录";
    case "wx":
      return "微信扫码登录";
    case "register":
      return "注册账号";
    default:
      return "账号密码登录";
  }
});

const handleBack = () => {
  loginMethod.value = "password";
};
</script>

<style scoped lang="scss">
.login {
  position: relative;
  display: flex;
  height: 100%;
  width: 100%;
  overflow: hidden;
  background-color: #f5f7fb;
  transition: background-color 0.3s ease;

  &.is-dark {
    background-color: #0e1016;
  }

  .logo {
    position: fixed;
    left: 20px;
    top: 20px;
    z-index: 2;
  }

  // 渐变网格 + 流动光斑背景
  .login-bg {
    position: absolute;
    inset: 0;
    pointer-events: none;

    &__grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(var(--n-border-color) 1px, transparent 1px),
        linear-gradient(90deg, var(--n-border-color) 1px, transparent 1px);
      background-size: 64px 64px;
      opacity: 0.5;
      -webkit-mask-image: radial-gradient(ellipse at 50% 40%, #000 30%, transparent 75%);
      mask-image: radial-gradient(ellipse at 50% 40%, #000 30%, transparent 75%);
    }

    &__orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(90px);
      opacity: 0.55;
      animation: orbFloat 20s ease-in-out infinite;
    }

    &__orb--1 {
      width: 560px;
      height: 560px;
      left: -140px;
      top: -140px;
      background: radial-gradient(circle at 30% 30%, #3b6ef5 0%, transparent 65%);
    }

    &__orb--2 {
      width: 480px;
      height: 480px;
      right: -120px;
      top: 12%;
      background: radial-gradient(circle at 60% 40%, #7c5cf0 0%, transparent 65%);
      animation-delay: -7s;
    }

    &__orb--3 {
      width: 440px;
      height: 440px;
      left: 38%;
      bottom: -180px;
      background: radial-gradient(circle at 50% 50%, #22d3ee 0%, transparent 65%);
      animation-delay: -13s;
    }
  }

  .login-inner {
    position: relative;
    z-index: 1;
    flex: 1 1 50%;
    margin-top: 456px;
    margin-left: 154px;

    &__title {
      font-size: 72px;
      font-weight: 700;
      color: color-mix(in oklch, var(--primary-color) 90%, rgba(255, 255, 255, 0.8));
      margin-bottom: -4px;
    }

    &__subtitle {
      font-size: 38px;
      font-weight: 500;
      margin: 0;
      background: var(--linear-gradient-color);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      -webkit-text-fill-color: transparent;
    }
  }

  .login-card {
    position: relative;
    z-index: 1;
    flex: 1 1 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

@keyframes orbFloat {
  0%,
  100% {
    transform: translate(0, 0) scale(1);
  }

  33% {
    transform: translate(46px, -32px) scale(1.06);
  }

  66% {
    transform: translate(-32px, 24px) scale(0.94);
  }
}

@media screen and (max-width: 1500px) {
  .login .login-inner {
    margin-left: 120px;

    .login-inner__title {
      font-size: 50px;
    }

    .login-inner__subtitle {
      font-size: 25px;
    }
  }
}

@media screen and (max-width: 1280px) {
  .login .login-inner {
    display: none;
  }
}

@media screen and (max-width: 500px) {
  .login :deep(.n-card) {
    width: 350px;
  }
}
</style>
