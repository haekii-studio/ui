import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (relativePath: string) => readFileSync(join(root, relativePath), "utf8");

describe("Tailwind CSS v4 브리지 (src/tailwind.css)", () => {
  const bridge = read("src/tailwind.css");

  it("@custom-variant dark와 @theme inline을 선언한다", () => {
    expect(bridge).toContain("@custom-variant dark");
    expect(bridge).toContain("@theme inline");
  });

  it("참조하는 모든 --hkui-sys-* 토큰이 system.css·scale.css에 실제로 정의되어 있다", () => {
    const tokenSources = [
      read("src/styles/tokens/system.css"),
      read("src/styles/tokens/scale.css"),
    ].join("\n");
    const definedTokens = new Set(
      [...tokenSources.matchAll(/(--hkui-sys-[a-z0-9-]+)\s*:/g)].map((m) => m[1]),
    );
    const referencedTokens = [
      ...new Set([...bridge.matchAll(/var\((--hkui-sys-[a-z0-9-]+)\)/g)].map((m) => m[1])),
    ];

    expect(referencedTokens.length).toBeGreaterThanOrEqual(60);

    const missing = referencedTokens.filter((token) => !definedTokens.has(token));
    expect(missing).toEqual([]);
  });
});
