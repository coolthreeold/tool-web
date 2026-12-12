<!-- CustomForm.vue -->
<template>
  <n-form ref="formRef" :model="props.modelValue" v-bind="$attrs">
    <template v-for="column in props.columns" :key="column.path ?? `slot-${column.inputType}`">
      <!-- 支持动态显隐 -->
      <n-form-item v-if="getShow(column)" :label="column.label" :path="column.path" :rules="column.rules">
        <slot :name="column.path ?? 'default'" :column="column">
          <component
            :is="componentMap[column.inputType]"
            v-model:value="props.modelValue[column.path] as any"
            v-bind="column.props ?? {}"
            @update:value="(val: unknown) => updateModelValue(column, val)"
          />
        </slot>
      </n-form-item>
    </template>
  </n-form>
</template>

<script setup lang="ts">
import { ref } from "vue";
import {
  NForm,
  NFormItem,
  NRate,
  NInput,
  NSelect,
  NSwitch,
  NMention,
  NDatePicker,
  NRadioGroup,
  NTimePicker,
  NTreeSelect,
  NColorPicker,
  NInputNumber,
  NDynamicTags,
  NCheckboxGroup,
  type FormInst,
} from "naive-ui";
import { type CustomFormProps, type CustomFormColumn, CustomFormColumnType } from "./index.ts";
import { debounce } from "lodash";

defineOptions({
  name: "CustomForm"
});

const componentMap = {
  [CustomFormColumnType.Rate]: NRate,
  [CustomFormColumnType.Input]: NInput,
  [CustomFormColumnType.Select]: NSelect,
  [CustomFormColumnType.Switch]: NSwitch,
  [CustomFormColumnType.Mention]: NMention,
  [CustomFormColumnType.Radio]: NRadioGroup,
  [CustomFormColumnType.Checkbox]: NCheckboxGroup,
  [CustomFormColumnType.Number]: NInputNumber,
  [CustomFormColumnType.DatePicker]: NDatePicker,
  [CustomFormColumnType.ColorPicker]: NColorPicker,
  [CustomFormColumnType.DynamicTags]: NDynamicTags,
  [CustomFormColumnType.TimePicker]: NTimePicker,
  [CustomFormColumnType.TreeSelect]: NTreeSelect,
  // Slot 类型在模板 v-if 拦截，这里放 null 兜底
  [CustomFormColumnType.Slot]: null
};

const props = defineProps<CustomFormProps>();
const emit = defineEmits(["update:model-value", "change"]);

/** 判断是否展示 */
const getShow = (column: CustomFormColumn): boolean => {
  if (column.show === undefined) return true;
  return typeof column.show === "function" ? column.show(props.modelValue) : column.show;
};

const updateModelValue = debounce((column: CustomFormColumn, val: unknown) => {
  emit("change", { column, value: val });
}, 200);

const formRef = ref<FormInst>();

const validate: FormInst["validate"] = (...args) => {
  return formRef.value!.validate(...args);
};

const restoreValidation = () => {
  return formRef.value?.restoreValidation();
};

defineExpose({
  validate,
  restoreValidation
});
</script>

<style scoped lang="scss">
.n-input,
.n-input-number {
  width: 100%;
}
</style>
