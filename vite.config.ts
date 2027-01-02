import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import dts from "vite-plugin-dts";
import { resolve } from "node:path";
import pkg from "./package.json" with { type: "json" };

// 서랍(패키지 입구) 목록이다. package.json의 exports와 같은 순서와 이름을 유지한다.
const drawers = ["utils", "react", "store", "api", "next", "sentry", "mocks"];

// dependencies와 peerDependencies는 번들에 넣지 않고 앱이 설치한 것을 쓰게 한다.
const externals = [
  ...Object.keys(pkg.dependencies ?? {}),
  ...Object.keys(pkg.peerDependencies ?? {}),
  "react/jsx-runtime",
  "react/compiler-runtime",
];

export default defineConfig({
  plugins: [
    react(),
    // plugin-react 6에는 babel 옵션이 없으므로 React Compiler는 Babel 프리셋으로 건다.
    babel({ presets: [reactCompilerPreset({ target: "19" })] }),
    dts({ entryRoot: "src", outDir: "dist", exclude: ["**/*.test.*"] }),
  ],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    minify: false,
    sourcemap: false,
    lib: {
      // 키를 "<서랍>/index"로 둬야 dist/<서랍>/index.js가 나와 exports 경로와 맞는다.
      entry: Object.fromEntries(
        drawers.map((d) => [`${d}/index`, resolve(import.meta.dirname, `src/${d}/index.ts`)])
      ),
      formats: ["es"],
    },
    rollupOptions: {
      external: (id) => externals.some((dep) => id === dep || id.startsWith(`${dep}/`)),
      output: {
        preserveModules: true,
        preserveModulesRoot: "src",
        entryFileNames: "[name].js",
      },
      // "use client"는 Vite 8(Rolldown)이 스스로 보존하므로 별도 플러그인을 넣지 않는다.
    },
  },
});
