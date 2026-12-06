<!--
 * @FileDescription: 登录页
-->
<template>
  <div :style="backgroudStyle" class="login">
    <Logo :size="60" :float-y="-6" :float-scale="0.98" />
    <SwitchSetting />
    <Transition name="scale-fade" appear>
      <div class="login-inner">
        <h1 :style="textStyle" class="login-inner__title">前端开发者工具箱</h1>
        <h2 :style="textStyle" class="login-inner__subtitle">Vue3 + TypeScript + NaiveUI</h2>
      </div>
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
import LightBg from "@/assets/images/login/bg_light.png";
import DarkBg from "@/assets/images/login/bg_dark.png";
import { SwitchSetting } from "@/components/index.ts";
import { Logo } from "@/components/index.ts";
import { usePreference } from "@/store/modules/usePreference.ts";
import { ThemeMode } from "@/preference/index.ts";

defineOptions({
  name: "Login"
});


const preferenceStore = usePreference();

const textStyle = computed(() => {
  return {
    color: preferenceStore.theme?.Button?.common?.textColor2
  };
});

const backgroudStyle = computed(() => {
  return {
    // backgroundColor: preferenceStore.theme?.common?.baseColor,
    backgroundImage: `url(${preferenceStore.preference.theme.themeMode === ThemeMode.dark ? DarkBg : LightBg})`
  };
});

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
  if (loginMethod.value === "phone") {
    return "手机号登录";
  } else if (loginMethod.value === "wx") {
    return "微信扫码登录";
  } else if (loginMethod.value === "register") {
    return "注册账号";
  }

  return "账号密码登录";
});

const handleBack = () => {
  loginMethod.value = "password";
};
</script>

<style scoped lang="scss">
.login {
  display: flex;
  background: url("@/assets/images/login/bg_light.png");
  background-position: center;
  background-repeat: no-repeat;
  background-size: 100% 100%;
  height: 100%;
  width: 100%;
  animation: all 0.3s ease-in-out;

  .logo {
    position: fixed;
    left: 20px;
    top: 20px;
  }

  .login-inner {
    flex: 1 1 50%;
    margin-top: 456px;
    margin-left: 154px;

    .login-inner__title {
      font-size: 72px;
      font-weight: 700;
      margin-bottom: -4px;
    }

    .login-inner__subtitle {
      font-size: 38px;
      font-weight: 500;
      margin: 0;
    }
  }

  .login-card {
    flex: 1 1 50%;
    display: flex;

    .swith-tab {
      position: fixed;
      top: 20px;
      right: 20px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 15px;
      border-radius: 50%;
      height: 44px;

      &:hover {
        filter: brightness(0.9);
      }

      .n-icon:hover {
        scale: 1.2;
        cursor: pointer;
      }
    }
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
  .login {
    background-image: none !important;

    .login-inner {
      display: none;
    }
  }
}

@media screen and (max-width: 500px) {
  .login :deep(.n-card) {
    width: 350px;
  }
}
</style>
