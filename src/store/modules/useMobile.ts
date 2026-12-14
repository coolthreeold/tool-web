import { ref } from "vue";
import { defineStore } from "pinia";

export const useMobileOperation = defineStore("mobile", () => {
  const showMenu = ref(false);

  const updateShowMenu = () => {
    showMenu.value = !showMenu.value;
  };

  return {
    showMenu,
    updateShowMenu
  };
});
