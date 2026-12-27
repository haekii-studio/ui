import { readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  EMPTY_STATE_LINE_KINDS,
  EMPTY_STATE_LINE_META,
  EMPTY_STATE_LINE_SCENES,
  EMPTY_STATE_LINE_VIEWBOX,
  isEmptyStateLineKind,
  renderEmptyStateLineSvg,
  renderScene2dSvg,
  renderScenePixelSvg,
  SCENE_2D_VIEWBOX,
  SCENE_ASSETS,
  SCENE_CREWS,
  SCENE_KIND_META,
  SCENE_KINDS,
  SCENE_PIXEL_VIEWBOX,
  SCENE_STYLE_META,
  SCENE_STYLES,
  scene2dDataUri,
  scene3dRelativePath,
  scene3dSpecifier,
  scenePixelDataUri,
} from "./empty-state";

const CREWS_ROOT = new URL("../../assets/crews/", import.meta.url);

describe("크루 상태 일러스트(Scenes) 및 라인 필드", () => {
  it("Scenes 목록은 2 크루 × 7 상태 = 14장이고 3d·2d·pixel 스타일이 모두 활성화되어 있다", () => {
    expect(SCENE_CREWS).toEqual(["bite", "glyph"]);
    expect(SCENE_STYLES).toEqual(["3d", "2d", "pixel"]);
    expect(SCENE_KINDS).toEqual([
      "empty",
      "search",
      "not-found",
      "error",
      "unselected",
      "welcome",
      "done",
    ]);
    expect(SCENE_ASSETS).toHaveLength(14);
    expect(new Set(SCENE_ASSETS.map((asset) => asset.file)).size).toBe(14);
    expect(Object.keys(SCENE_KIND_META)).toEqual([...SCENE_KINDS]);
    expect(SCENE_STYLE_META["3d"].available).toBe(true);
    expect(SCENE_STYLE_META["2d"].available).toBe(true);
    expect(SCENE_STYLE_META.pixel.available).toBe(true);
    expect(SCENE_STYLE_META.pixel.pixelated).toBe(true);
    expect(SCENE_KIND_META["not-found"].httpCode).toBe("40x");
    expect(SCENE_KIND_META.error.httpCode).toBe("50x");
    expect(scene3dRelativePath("glyph", "not-found")).toBe("glyph/3d/scenes/not-found.webp");
    expect(scene3dSpecifier("bite", "done")).toBe(
      "@haekii-studio/ui/assets/crews/bite/3d/scenes/done.webp",
    );
  });

  it("목록과 실제 3D 씬 WebP 파일 14장이 정확히 일치하고 모두 RIFF/WEBP 파일이다", () => {
    const files = SCENE_CREWS.flatMap((crew) =>
      readdirSync(new URL(`${crew}/3d/scenes/`, CREWS_ROOT)).map(
        (name) => `${crew}/3d/scenes/${name}`,
      ),
    );
    expect(files.sort()).toEqual(SCENE_ASSETS.map((asset) => asset.file).sort());
    for (const asset of SCENE_ASSETS) {
      const url = new URL(asset.file, CREWS_ROOT);
      expect(statSync(url).size).toBeGreaterThan(1024);
      const head = readFileSync(url).subarray(0, 12);
      expect(head.subarray(0, 4).toString("ascii")).toBe("RIFF");
      expect(head.subarray(8, 12).toString("ascii")).toBe("WEBP");
    }
  });

  it("2D 씬 SVG 14종은 그라데이션·필터·순흑(#000000) 없이 투명 바탕으로 그린다", () => {
    for (const crew of SCENE_CREWS) {
      for (const kind of SCENE_KINDS) {
        const svg = renderScene2dSvg(crew, kind);
        expect(svg).toContain(`viewBox="${SCENE_2D_VIEWBOX}"`);
        expect(svg).toContain('aria-hidden="true"');
        expect(svg).not.toMatch(/gradient|filter|drop-shadow/i);
        expect(svg).not.toMatch(/#000000|#000\b/i);
        const uri = scene2dDataUri(crew, kind);
        expect(uri.startsWith("data:image/svg+xml;charset=utf-8,")).toBe(true);
      }
    }
    expect(renderScene2dSvg("glyph", "not-found")).toContain("#FAF9FC");
    expect(renderScene2dSvg("glyph", "error")).toContain("#FAF9FC");
  });

  it("픽셀 씬 SVG 14종은 정수 격자 96×64 crispEdges이고 그라데이션·필터·순흑 없이 투명 바탕으로 그린다", () => {
    for (const crew of SCENE_CREWS) {
      for (const kind of SCENE_KINDS) {
        const svg = renderScenePixelSvg(crew, kind);
        expect(svg).toContain(`viewBox="${SCENE_PIXEL_VIEWBOX}"`);
        expect(svg).toContain('shape-rendering="crispEdges"');
        expect(svg).toContain('aria-hidden="true"');
        expect(svg).not.toMatch(/gradient|filter|drop-shadow/i);
        expect(svg).not.toMatch(/#000000|#000\b/i);
        const uri = scenePixelDataUri(crew, kind);
        expect(uri.startsWith("data:image/svg+xml;charset=utf-8,")).toBe(true);
        expect(decodeURIComponent(uri.slice(uri.indexOf(",") + 1))).toBe(svg);
      }
    }
    expect(renderScenePixelSvg("glyph", "not-found")).toContain("#FAF9FC");
    expect(renderScenePixelSvg("glyph", "error")).toContain("#FAF9FC");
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
