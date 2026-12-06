// src/env.d.ts
/// <reference types="vite/client" />

declare const __VITE_VERSION__: string;

declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<object, object, unknown>;
  export default component;
}