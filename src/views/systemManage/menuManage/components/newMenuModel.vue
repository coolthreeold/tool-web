<!--
 * @FileDescription: 新增菜单
-->
<template>
  <n-drawer v-model:show="showModel" preset="card" style="width: 400px;">
    <n-drawer-content :title="title" closable>
      <CustomForm ref="customFormRef" v-model="formState" :columns="columns" :rules="rules" />

      <template #footer>
        <n-space justify="end">
          <n-button type="primary" :loading="submitLoading" @click="handleSubmit">保存</n-button>
        </n-space>
      </template>
    </n-drawer-content>
  </n-drawer>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { CustomForm } from "@/components/index.ts";
import { type CustomFormColumn, CustomFormColumnType } from "@/components/index.ts";
import { create, update } from "@/api/app/menu.ts";
import type { MenuCreateParams } from "@/api/app/type.ts";
import { useMessage, useThemeVars, type MentionProps, type FormValidationError, type FormItemRule } from "naive-ui";
import { filterIcons } from "@/utils/Dynamic.ts";
import { useMenu } from "@/store/modules/useMenu.ts";
import { pinyin } from "pinyin-pro";
import { cloneDeep } from "lodash";

defineOptions({
  name: "NewMenuModel",
});

interface Props {
  modelValue: boolean;
  isEdit: boolean;
};

const props = withDefaults(defineProps<Props>(), {});
const emit = defineEmits(["update:modelValue", "update:isEdit", "refresh"]);

const menuStore = useMenu();

const title = computed(() => {
  return props.isEdit ? "编辑菜单" : "新增菜单";
});

const showModel = computed({
  get: () => props.modelValue,
  set: (val) => {
    emit("update:modelValue", val);
    emit("update:isEdit", false);
  },
});

const formState = ref<MenuCreateParams>({
  name: "",
  code: "",
  path: "",
  component: "",
  icon: "",
  parentId: 0,
  sort: 0,
  title: "",
});

const themeVars = useThemeVars();
const handleSearch = (pattern: string) => {
  if (!pattern) {
    (columns.value[6].props as MentionProps).options = [];
    return;
  }

  (columns.value[6].props as MentionProps).options = filterIcons(pattern, { size: 16, color: themeVars.value.textColorBase });
};

const getFirstLetters = (str: string): string => {
  return pinyin(str, { pattern: "first", toneType: "none", type: "array" }).map(s => s.toUpperCase()).join("");
};

const columns = ref<CustomFormColumn[]>([
  {
    label: "菜单名称",
    path: "title",
    inputType: CustomFormColumnType.Input,
    props: {
      placeholder: "请输入菜单名称",
      onInput: (val) => {
        formState.value.code = getFirstLetters(val);
      }
    },
  },
  {
    label: "菜单编码",
    path: "code",
    inputType: CustomFormColumnType.Input,
    props: {
      placeholder: "请输入菜单编码",
    },
  },
  {
    label: "路由路径",
    path: "path",
    inputType: CustomFormColumnType.Input,
    props: {
      placeholder: "请输入路由路径",
    },
  },
  {
    label: "组件名称",
    path: "name",
    inputType: CustomFormColumnType.Input,
    props: {
      placeholder: "请输入组件名称",
    },
  },
  {
    label: "页面路径",
    path: "component",
    inputType: CustomFormColumnType.Input,
    props: {
      placeholder: "请输入页面路径",
    },
  },
  {
    label: "菜单类型",
    path: "type",
    inputType: CustomFormColumnType.Select,
    props: {
      placeholder: "请选择菜单类型",
    },
  },
  {
    label: "图标",
    path: "icon",
    inputType: CustomFormColumnType.Select,
    props: {
      placeholder: "请输入菜单图标",
      options: [],
      filterable: true,
      onSearch: handleSearch
    },
  },
  {
    label: "排序",
    path: "sort",
    inputType: CustomFormColumnType.Number,
    props: {
      placeholder: "请输入菜单序号",
    },
  }
]);

if (menuStore.currentNode?.icon) {
  handleSearch(menuStore.currentNode?.icon);
}

const rules = ref({
  title: {
    required: true,
    message: "请输入菜单名称",
    trigger: ["blur", "input"],
  },
  name: {
    message: "请输入组件名称",
    trigger: ["blur", "input"],
    validator: (role: FormItemRule, value: string) => {
      if (RegExp(/[^A-Za-z]/g).test(value)) {
        return new Error("组件名称只能包含字母");
      }
    }
  },
  code: {
    required: true,
    trigger: ["blur", "input"],
    validator: (_: FormItemRule, value: string) => {
      if (!value) {
        return new Error("请输入菜单编码");
      } else if (RegExp(/[^A-Za-z]/g).test(value)) {
        return new Error("菜单编码只能包含字母");
      }

      return true;
    }
  },
  path: {
    required: true,
    message: "请输入菜单路径",
    trigger: ["blur", "input"],
  },
  // component: {
  //   required: true,
  //   message: "请输入页面路径",
  //   trigger: ["blur", "input"],
  // },
});

const submitLoading = ref(false);
const customFormRef = ref();
const message = useMessage();

const handleSubmit = async () => {
  submitLoading.value = true;
  customFormRef.value?.validate((error: FormValidationError[]) => {
    if (!error) {
      const api = props.isEdit ? update : create;
      api({
        ...formState.value,
        parentId: props.isEdit ? menuStore.currentNode?.parentId || 0 : menuStore.currentNode?.id || 0,
        id: menuStore.currentNode?.id || undefined,
      }).then(res => {
        if (res.code === 200) {
          if (props.isEdit) {
            const findIndex = menuStore.menus.findIndex(f => f.id === res.data.id);
            if (findIndex !== -1) menuStore.updateMenus(findIndex, 1, res.data);
          } else {
            menuStore.updateMenus(menuStore.menus.length - 1, 0, res.data);
          }

          emit("update:isEdit", false);
          emit("update:modelValue", false);
          message.success("保存成功");
        }
      }).finally(() => {
        submitLoading.value = false;
      });
    } else {
      submitLoading.value = false;
    }
  });
};

  console.log("---------------");
watch(() => props.modelValue, (visible: boolean) => {
  console.log("---------------");

    if (!visible) return;

    if (props.isEdit && menuStore.currentNode) {
      const node = cloneDeep(menuStore.currentNode);
      formState.value = {
        name: node.name ?? "",
        code: node.code ?? "",
        path: node.path ?? "",
        component: node.component ?? "",
        icon: node.icon ?? "",
        parentId: node.parentId ?? 0,
        sort: node.sort ?? 0,
        title: node.title ?? "",
      };
    } else {
      formState.value = {
        name: "",
        code: "",
        path: "",
        component: "",
        icon: "",
        parentId: 0,
        sort: 0,
        title: "",
      };
    }
  },
  { immediate: true },
);
</script>

<style scoped lang="scss">

</style>
