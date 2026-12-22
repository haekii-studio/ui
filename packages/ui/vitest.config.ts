import { defineConfig } from "vitest/config";

// 코어·에셋 단위 테스트를 Node에서 돌린다.
export default defineConfig({
  test: {
    include: ["src/core/**/*.test.ts", "src/assets/**/*.test.ts"],
    environment: "node",
  },
});
