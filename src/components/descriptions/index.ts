import type { VNode } from "vue";

export const DescriptionColumnType = {
  NORMAL: "NORMAL",
  ICON: "ICON"
} as const;

type ColumnType = (typeof DescriptionColumnType)[keyof typeof DescriptionColumnType];

export interface DescriptionColumn {
  label: string;
  path: string;
  slot?: string;
  valueSlot?: string;
  type?: ColumnType;
  formatter?: (column: DescriptionColumn) => VNode | string;
}

export interface DescriptionsProps<T extends Record<string, unknown> = Record<string, unknown>> {
  data: T;
  columns: DescriptionColumn[];
  labelWidth?: string;
  cols?: string | number;
}
