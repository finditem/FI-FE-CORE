import tsParser from "@typescript-eslint/parser";
import importX from "eslint-plugin-import-x";

// 서랍 경로. 서랍끼리는 아래 표의 방향으로만 import한다.
// utils <- react, store <- api <- next / mocks는 api 타입만 쓴다. sentry는 다른 서랍과 섞이지 않는다.
const drawer = (name) => `./src/${name}`;

export default [
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: { parser: tsParser },
    plugins: { "import-x": importX },
    settings: {
      "import-x/resolver-next": [
        importX.createNodeResolver({ extensions: [".ts", ".tsx", ".js"] }),
      ],
    },
    rules: {
      "import-x/no-restricted-paths": [
        "error",
        {
          zones: [
            {
              target: drawer("utils"),
              from: ["react", "store", "api", "next", "sentry", "mocks"].map(drawer),
              message: "utils 서랍은 다른 서랍을 import하지 않습니다.",
            },
            {
              target: drawer("react"),
              from: ["store", "api", "next", "sentry", "mocks"].map(drawer),
              message: "react 서랍은 utils만 import합니다.",
            },
            {
              target: drawer("store"),
              from: ["react", "api", "next", "sentry", "mocks"].map(drawer),
              message: "store 서랍은 utils만 import합니다.",
            },
            {
              target: drawer("api"),
              from: ["react", "next", "sentry", "mocks"].map(drawer),
              message: "api 서랍은 store, utils만 import합니다.",
            },
            {
              target: drawer("next"),
              from: ["sentry", "mocks"].map(drawer),
              message: "next 서랍은 sentry, mocks를 import하지 않습니다.",
            },
            {
              target: drawer("sentry"),
              from: ["utils", "react", "store", "api", "next", "mocks"].map(drawer),
              message: "sentry 서랍은 다른 서랍을 import하지 않습니다.",
            },
            {
              target: drawer("mocks"),
              from: ["utils", "react", "store", "next", "sentry"].map(drawer),
              message: "mocks 서랍은 api의 타입만 import합니다.",
            },
          ],
        },
      ],
      // core는 앱 코드, 문구, 화면 이동에 기대지 않는다. 필요한 값은 앱이 인자나 콜백으로 넘긴다.
      "no-restricted-imports": [
        "error",
        {
          paths: [
            { name: "next-intl", message: "core는 문구를 쓰지 않습니다. 문구는 앱에 둡니다." },
            { name: "next/navigation", message: "화면 이동은 앱 콜백으로 넘깁니다." },
          ],
          patterns: [
            { group: ["@/*"], message: "core 안에서는 상대 경로만 씁니다." },
            { group: ["@/i18n/*"], message: "라우팅 정보는 앱이 configureCore로 넘깁니다." },
          ],
        },
      ],
      // Vite는 라이브러리 빌드에서도 import.meta.env를 빌드 시점 값으로 바꿔 넣는다.
      // 공개 패키지에 값이 박히지 않도록 아예 쓰지 않는다.
      "no-restricted-syntax": [
        "error",
        {
          selector: "MemberExpression[object.type='MetaProperty'][property.name='env']",
          message: "import.meta.env는 쓰지 않습니다. 값은 앱이 configureCore로 넘깁니다.",
        },
      ],
    },
  },
];
