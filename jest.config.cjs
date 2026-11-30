// 패키지가 "type": "module"이라서 Jest 설정은 CommonJS(.cjs)로 둔다.
/** @type {import("jest").Config} */
module.exports = {
  testEnvironment: "jsdom",
  roots: ["<rootDir>/src"],
  testMatch: ["**/*.test.{ts,tsx}"],
  transform: {
    "^.+\\.(ts|tsx)$": ["ts-jest", { tsconfig: { jsx: "react-jsx", module: "commonjs" } }],
  },
  moduleNameMapper: {
    // server-only는 import 즉시 에러를 던지므로 테스트에서는 빈 모듈로 바꾼다.
    "^server-only$": "<rootDir>/jest.emptyModule.cjs",
  },
  // configureCore가 생기면(A1-7a) jest.setup에서 테스트용 설정을 호출하도록 setupFilesAfterEnv를 추가한다.
};
