import js from "@eslint/js";
import pluginVue from "eslint-plugin-vue";
import tseslint from "typescript-eslint";
import prettierConfig from "eslint-config-prettier";

export default [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs["flat/recommended"],
  prettierConfig,
  // TS / JS 文件
  {
    files: ["**/*.{ts,js}"],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module"
      },
      globals: {
        console: "readonly"
      }
    },
    rules: {
      semi: ["error", "always"],
      quotes: [
        "error",
        "double",
        {
          allowTemplateLiterals: true,
          avoidEscape: true
        }
      ],
      "space-infix-ops": "error",
      "linebreak-style": "off",
      "object-curly-newline": "off",
      "array-bracket-newline": "off",
      "max-len": "off",
      "no-undef": "off",
      "@typescript-eslint/no-undef": "off",
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        {
          prefer: "type-imports",
          fixStyle: "inline-type-imports"
        }
      ]
    }
  },
  // Vue 文件重点：外层parser留给vue-eslint-parser
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: pluginVue.parser, // vue-eslint-parser
      parserOptions: {
        parser: tseslint.parser, // script内部交给ts解析器
        ecmaVersion: "latest",
        sourceType: "module"
      },
      globals: {
        console: "readonly"
      }
    },
    rules: {
      "vue/multi-word-component-names": "off",
      "no-undef": "off",
      "@typescript-eslint/no-undef": "off"
    }
  },
  {
    ignores: ["dist", "node_modules"]
  }
];
