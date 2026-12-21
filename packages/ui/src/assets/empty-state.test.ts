import { readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  drawingRecolorMatrix,
  EMPTY_STATE_ASSETS,
  EMPTY_STATE_KIND_META,
  EMPTY_STATE_KINDS,
  EMPTY_STATE_LINE_KINDS,
  EMPTY_STATE_LINE_META,
  EMPTY_STATE_LINE_SCENES,
  EMPTY_STATE_LINE_VIEWBOX,
  EMPTY_STATE_STYLE_META,
  EMPTY_STATE_STYLES,
  emptyStateAssetRelativePath,
  emptyStateAssetSpecifier,
  isEmptyStateLineKind,
  pickEmptyStateVariant,
  renderDrawingRecolorFilterSvg,
  renderEmptyStateLineSvg,
} from "./empty-state";

const ROOT = new URL("../../assets/empty-state/", import.meta.url);

describe("빈 상태 일러스트", () => {
  it("목록은 3 스타일 × 5 상태 × 3 종류 = 45장이다", () => {
    expect(EMPTY_STATE_ASSETS).toHaveLength(45);
    expect(new Set(EMPTY_STATE_ASSETS.map((asset) => asset.file)).size).toBe(45);
    expect(Object.keys(EMPTY_STATE_STYLE_META)).toEqual([...EMPTY_STATE_STYLES]);
    expect(Object.keys(EMPTY_STATE_KIND_META)).toEqual([...EMPTY_STATE_KINDS]);
    expect(EMPTY_STATE_STYLE_META["pixel-8bit"].pixelated).toBe(true);
    expect(emptyStateAssetRelativePath("modern-3d", "not-found", 2)).toBe(
      "modern-3d/not-found-02.webp",
    );
    expect(emptyStateAssetSpecifier("drawing", "search", 1)).toBe(
      "@haekii-studio/ui/assets/empty-state/drawing/search-01.webp",
    );
    expect(EMPTY_STATE_ASSETS[0]).toEqual({
      style: "drawing",
      kind: "empty",
      variant: 1,
      file: "drawing/empty-01.webp",
      specifier: "@haekii-studio/ui/assets/empty-state/drawing/empty-01.webp",
      scene: "창고 · 선반",
    });
  });

  it("목록과 실제 WebP 파일 45장이 맞고 모두 RIFF/WEBP 파일이다", () => {
    const files = EMPTY_STATE_STYLES.flatMap((style) =>
      readdirSync(new URL(`${style}/`, ROOT)).map((name) => `${style}/${name}`),
    );
    expect(files.sort()).toEqual(EMPTY_STATE_ASSETS.map((asset) => asset.file).sort());
    for (const asset of EMPTY_STATE_ASSETS) {
      const url = new URL(asset.file, ROOT);
      expect(statSync(url).size).toBeGreaterThan(1024);
      const head = readFileSync(url).subarray(0, 12);
      expect(head.subarray(0, 4).toString("ascii")).toBe("RIFF");
      expect(head.subarray(8, 12).toString("ascii")).toBe("WEBP");
    }
  });

  it("시드로 고른 종류는 1·2·3 중 하나이고 늘 같다", () => {
    const seeds = ["projects", "documents", "schedule", "team", "inbox", "archive"];
    for (const seed of seeds) {
      const variant = pickEmptyStateVariant(seed);
      expect([1, 2, 3]).toContain(variant);
      expect(pickEmptyStateVariant(seed)).toBe(variant);
    }
    expect(new Set(seeds.map(pickEmptyStateVariant)).size).toBeGreaterThan(1);
  });

  it("드로잉 재착색 행렬은 20개 수이고 검정은 선 색, 코발트는 포인트 색으로 옮긴다", () => {
    const values = drawingRecolorMatrix("#336699", "#ff8800").split(" ");
    expect(values).toHaveLength(20);
    for (const value of values) expect(value).toMatch(/^-?\d+(\.\d{1,4})?$/);
    const matrix = values.map(Number);
    const apply = (r: number, g: number, b: number) =>
      [0, 1, 2].map((row) => {
        const [mr, mg, mb, , offset] = matrix.slice(row * 5, row * 5 + 5);
        return mr * r + mg * g + mb * b + offset;
      });
    const close = (actual: number[], expected: number[]) =>
      actual.forEach((value, index) => expect(value).toBeCloseTo(expected[index], 2));
    close(apply(0, 0, 0), [0x33 / 255, 0x66 / 255, 0x99 / 255]);
    close(apply(0.12, 0.25, 0.72), [1, 0x88 / 255, 0]);
    expect(matrix.slice(15)).toEqual([0, 0, 0, 1, 0]);
    expect(drawingRecolorMatrix("#000", "#000")).toBe("0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0");
    expect(() => drawingRecolorMatrix("blue", "#fff")).toThrow();
  });

  it("재착색 필터 SVG는 sRGB로 계산하는 feColorMatrix 하나를 담는다", () => {
    const svg = renderDrawingRecolorFilterSvg("doc-ink", "#1f2937", "#2563eb");
    expect(svg).toContain('<filter id="doc-ink" color-interpolation-filters="sRGB">');
    expect(svg).toContain(
      `<feColorMatrix type="matrix" values="${drawingRecolorMatrix("#1f2937", "#2563eb")}" />`,
    );
  });

  it("라인 필드 8종 SVG는 하드코딩 색 없이 컴포넌트 색 변수(--_line-*, --_accent)만 참조한다", () => {
    expect(EMPTY_STATE_LINE_KINDS).toHaveLength(8);
    expect(Object.keys(EMPTY_STATE_LINE_META)).toEqual([...EMPTY_STATE_LINE_KINDS]);
    expect(Object.keys(EMPTY_STATE_LINE_SCENES)).toEqual([...EMPTY_STATE_LINE_KINDS]);
    expect(isEmptyStateLineKind("all-done")).toBe(true);
    expect(isEmptyStateLineKind("unknown")).toBe(false);
    for (const kind of EMPTY_STATE_LINE_KINDS) {
      const svg = renderEmptyStateLineSvg(kind);
      expect(svg).toContain(`viewBox="${EMPTY_STATE_LINE_VIEWBOX}"`);
      expect(svg).toContain('aria-hidden="true"');
      expect(svg).toContain("var(--_accent)");
      expect(svg).toContain("var(--_line-strong)");
      expect(svg).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    }
  });
});
