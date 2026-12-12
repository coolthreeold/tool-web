import type {
  InputProps,
  SelectProps,
  CheckboxGroupProps,
  RadioGroupProps,
  ColorPickerProps,
  DatePickerProps,
  InputNumberProps,
  SwitchProps,
  RateProps,
  TimePickerProps,
  TreeSelectProps,
  MentionProps,
  DynamicTagsProps,
  FormItemRule,
  MentionOption,
} from "naive-ui";

export const CustomFormColumnType = {
  Input: "input",
  Select: "select",
  Checkbox: "checkbox",
  Radio: "radio",
  ColorPicker: "color-picker",
  DatePicker: "date-picker",
  Number: "number",
  DynamicTags: "dynamic-tags",
  Mention: "mention",
  Rate: "rate",
  Switch: "switch",
  TimePicker: "time-picker",
  TreeSelect: "tree-select",
  Slot: "slot"
} as const;

export type CustomFormColumnTypeValues = (typeof CustomFormColumnType)[keyof typeof CustomFormColumnType];

type DistributeOmit<T, K extends string> = T extends unknown ? Omit<T, K> : never;

type RawColumnPropsMap = {
  [CustomFormColumnType.Input]: InputProps;
  [CustomFormColumnType.Select]: SelectProps;
  [CustomFormColumnType.Checkbox]: CheckboxGroupProps;
  [CustomFormColumnType.Radio]: RadioGroupProps;
  [CustomFormColumnType.ColorPicker]: ColorPickerProps;
  [CustomFormColumnType.DatePicker]: DatePickerProps;
  [CustomFormColumnType.Number]: InputNumberProps;
  [CustomFormColumnType.DynamicTags]: DynamicTagsProps;
  [CustomFormColumnType.Mention]: MentionProps & { options: MentionOption[] };
  [CustomFormColumnType.Rate]: RateProps;
  [CustomFormColumnType.Switch]: SwitchProps;
  [CustomFormColumnType.TimePicker]: TimePickerProps;
  [CustomFormColumnType.TreeSelect]: TreeSelectProps;
  [CustomFormColumnType.Slot]: Record<string, unknown>;
};

type ColumnPropsMap = {
  [K in keyof RawColumnPropsMap]: DistributeOmit<RawColumnPropsMap[K], "value">;
};

type CustomFormColumnBase<T extends Record<string, unknown>> = {
  label?: string;
  inputType: CustomFormColumnTypeValues;
  rules?: FormItemRule | FormItemRule[];
  show?: boolean | ((model: T) => boolean);
  disabled?: boolean | ((model: T) => boolean);
};

type CustomFormColumnByType<T extends Record<string, unknown>> = {
  [K in CustomFormColumnTypeValues]: CustomFormColumnBase<T> & { path: keyof T & string; props?: ColumnPropsMap[K] };
}[CustomFormColumnTypeValues];

export type CustomFormColumn<T extends Record<string, unknown> = Record<string, unknown>> = CustomFormColumnByType<T>;

export interface CustomFormProps<T extends Record<string, unknown> = Record<string, unknown>> {
  modelValue: T;
  columns: CustomFormColumn<T>[];
}
