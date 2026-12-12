import { loadEnv, type ConfigEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import svgLoader from "vite-svg-loader";
import VitePluginVueDevTools from "vite-plugin-vue-devtools";
import Icons from "unplugin-icons/vite";
import IconsResolver from "unplugin-icons/resolver";
import { NaiveUiResolver } from "unplugin-vue-components/resolvers";
import { ViteImageOptimizer } from "vite-plugin-image-optimizer";
import { analyzer } from "vite-bundle-analyzer";
import { resolve } from "path";
import { defineConfig } from "vite";
import pkg from "./package.json" with { type: "json" };

// https://vite.dev/config/
export default ({ mode }: ConfigEnv) => {
  const env = loadEnv(mode, process.cwd());
  const isAnalyze = mode === "analyze";

  return defineConfig({
    base: env.VITE_BASE_URL,
    devtools: {
      // Remove this `apply` property to enable devtools for build as well
      apply: "serve"
    },
    resolve: {
      alias: {
        "@": resolve(import.meta.dirname, "src")
      }
    },
    plugins: [
      vue(),
      AutoImport({
        imports: [
          "vue",
          {
            "naive-ui": ["useDialog", "useMessage", "useNotification", "useLoadingBar"]
          }
        ]
      }),
      Components({
        resolvers: [
          NaiveUiResolver(),
          IconsResolver({
            prefix: "i",
            enabledCollections: ["icon"],
          }),
        ]
      }),
      Icons({ compiler: "vue3" }),
      ...(isAnalyze ? [analyzer({ analyzerMode: "server", openAnalyzer: true })] : []),
      ViteImageOptimizer({
        logStats: true, // 看打包日志，哪些图被优化、压缩比例
        png: {
          quality: 80,
          compressionLevel: 9 // 压缩级别 0~9
        },
        webp: {
          quality: 80
        },
        cache: false // 调试阶段关掉缓存，避免一直用旧结果
      }),
      VitePluginVueDevTools(),
      svgLoader(),
    ],
    dev: {
      sourcemap: true // 开发环境开启sourcemap，方便调试
    },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "@/assets/css/mixins.scss" as *; @use "@/assets/css/common.scss" as *;'
        }
      }
    },
    define: {
      // 全局注入版本号
      __VITE_VERSION__: JSON.stringify(pkg.version)
    },
    build: {
      outDir: "dist",
      emptyOutDir: true, // 打包前清空dist目录
      sourcemap: false, // 生产关闭sourcemap，减小包体积；排查bug可以改成true
      minify: "terser", // 使用terser压缩（比esbuild强，可以删除console）
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true
        }
      },
      assetsInlineLimit: 0,
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        // 分包策略，拆分第三方依赖，避免单包过大
        output: {
          codeSplitting: true,
          chunkFileNames: "assets/js/[name]-[hash].js",
          entryFileNames: "assets/js/[name]-[hash].js",
          assetFileNames: "assets/[ext]/[name]-[hash].[ext]",
          manualChunks(id) {
            if (id.includes("naive-ui")) {
              return "naive-ui";
            }

            if (id.includes("node_modules")) {
              return "vendor";
            }
          }
        }
      }
    },
    server: {
      proxy: {
        "/tool/api": {
          target: env.VITE_SERVER,
          changeOrigin: true,
          rewrite: path => {
            const out = path.replace(/^\/tool\/api/, env.VITE_BASE_URL);
            console.log("proxy in :", path);
            console.log("proxy out:", out);

            return out;
          }
        },
      },
    },
  });
};
