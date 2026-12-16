<template>
  <div class="container">
    <div class="welcome">
      <h2>欢迎来到 DT 的个人网站</h2>
      <p>Vue3 + TypeScript + NaiveUI</p>
    </div>
  </div>
</template>

<script setup lang="ts">
defineOptions({
  name: "Home"
});
</script>

<style scoped lang="scss">
.container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;

  .welcome {
    text-align: center;
    color: var(--n-text-color);

    h2 {
      font-size: 28px;
      margin-bottom: 8px;
    }

    p {
      color: var(--n-text-color-3, rgba(128, 128, 128, 0.7));
      margin: 0;
    }
  }
}
</style>
