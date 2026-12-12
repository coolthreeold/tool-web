<!--
 * @FileDescription: 描述组件
-->
<template>
  <n-grid :cols="props.cols" :style="{ 'border-color': themVars.textColorDisabled }" class="descriptions">
    <n-grid-item
      v-for="(column, index) in props.columns"
      :key="index"
      class="descriptions-item"
    >
      <div
        :style="{
          width: props.labelWidth,
          background: themVars.dividerColor,
          'border-color': themVars.textColorDisabled,
        }"
        class="descriptions-item__label"
      >
        {{ column.label }}
      </div>
      <div :style="{ 'border-color': themVars.textColorDisabled }" class="descriptions-item__value text-ellipsis">
        <slot :name="column.valueSlot" :column="column">
          <component :is="getValue(column)" v-if="column.type" />
          <span v-else>{{ getValue(column) }}</span>
        </slot>
      </div>
    </n-grid-item>
  </n-grid>
</template>

<script setup lang="ts">
import { h } from "vue";
import { NIcon, useThemeVars } from "naive-ui";
import { type DescriptionsProps, type DescriptionColumn, DescriptionColumnType } from "./index.ts";
import { renderIcon } from "@/utils/Dynamic.ts";
import { isValue } from "@/utils/Common.ts";

defineOptions({
  name: "Descriptions",
});

const themVars = useThemeVars();

const props = withDefaults(defineProps<DescriptionsProps>(), {
  labelWidth: "120px",
});

const getValue = (column: DescriptionColumn) => {
  if (column.formatter) return column.formatter!(column);

  if (!column.type) {
    return isValue(props.data[column.path]) ? props.data[column.path] : "-";
  } else if (column.type === DescriptionColumnType.ICON) {
    return h(NIcon, { size: 18, color: themVars.value.textColorBase }, { default: () => renderIcon(props.data[column.path] as string) });
  }
};
</script>

<style scoped lang="scss">
.descriptions {
  min-width: 440px;
  border-top: 1px solid var(--n-resize-trigger-color);
  border-left: 1px solid var(--n-resize-trigger-color);
  border-radius: 3px;

  .descriptions-item {
    display: flex;
    align-items: center;
    height: 40px;

    .descriptions-item__label {
      text-align: center;
      height: 100%;
      padding: 10px;
      border-right: 1px solid;
      border-bottom: 1px solid;
    }

    .descriptions-item__value {
      height: 100%;
      padding: 10px;
      line-height: 20px;
      text-align: center;
      flex: 1;
      border-right: 1px solid var(--n-resize-trigger-color);
      border-bottom: 1px solid var(--n-resize-trigger-color);
    }
  }
}
</style>
