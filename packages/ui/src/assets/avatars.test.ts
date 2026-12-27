import { readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  AVATAR_ART_STYLES,
  AVATAR_CREWS,
  avatar3dRelativePath,
  avatar3dSpecifier,
  AVATAR_PIXEL_VIEWBOX,
  avatarPixelDataUri,
  avatarPresetDataUri,
  BITE_AVATARS,
  GLYPH_AVATARS,
  hashSeed,
  listAvatarPresets,
  pickAvatar,
  renderAvatarPixelSvg,
  renderAvatarPresetSvg,
} from "./avatars";

const CREWS_ROOT = new URL("../../assets/crews/", import.meta.url);

describe("크루 아바타 프리셋", () => {
  it("Bite Crew 5인 · Glyph Crew 5인, 모두 10종이고 id가 겹치지 않는다", () => {
    expect(AVATAR_CREWS).toEqual(["bite", "glyph"]);
    expect(AVATAR_ART_STYLES).toEqual(["3d", "2d", "pixel"]);
    expect(BITE_AVATARS.map((item) => item.slug)).toEqual([
      "donut",
      "cheese",
      "onigiri",
      "pudding",
      "mochi",
    ]);
    expect(GLYPH_AVATARS.map((item) => item.slug)).toEqual([
      "asterisk",
      "ampersand",
      "plus",
      "tilde",
      "bang",
    ]);
    const all = listAvatarPresets();
    expect(all).toHaveLength(10);
    expect(new Set(all.map((item) => item.id)).size).toBe(10);
    expect(avatar3dRelativePath("bite", "mochi")).toBe("bite/3d/avatars/mochi.webp");
    expect(avatar3dSpecifier("glyph", "bang")).toBe(
      "@haekii-studio/ui/assets/crews/glyph/3d/avatars/bang.webp",
    );
  });

  it("3D 아바타 WebP 10장이 모두 존재하고 RIFF/WEBP 파일이다", () => {
    for (const preset of listAvatarPresets()) {
      const url = new URL(preset.webpFile, CREWS_ROOT);
      expect(statSync(url).size).toBeGreaterThan(1024);
      const head = readFileSync(url).subarray(0, 12);
      expect(head.subarray(0, 4).toString("ascii")).toBe("RIFF");
      expect(head.subarray(8, 12).toString("ascii")).toBe("WEBP");
    }
  });

  it("시드 해시(FNV-1a)와 시드로 고른 아바타는 늘 같다", () => {
    expect(hashSeed("")).toBe(2166136261);
    expect(hashSeed("a")).toBe(0xe40c292c);
    const first = pickAvatar("member-17", "glyph");
    expect(pickAvatar("member-17", "glyph")).toEqual(first);
    expect(first.crew).toBe("glyph");
    expect(first.index).toBe(hashSeed("member-17") % 5);
    expect(first.id).toBe(GLYPH_AVATARS[first.index].id);
    expect(first.dataUri).toBe(avatarPresetDataUri({ crew: "glyph", seed: "member-17" }));
    expect(pickAvatar("member-17").crew).toBe("bite");
  });

  it("음수나 개수를 넘는 순서는 목록 안으로 돌려 넣는다", () => {
    expect(renderAvatarPresetSvg("bite", -1)).toBe(renderAvatarPresetSvg("bite", 4));
    expect(renderAvatarPresetSvg("glyph", 5)).toBe(renderAvatarPresetSvg("glyph", 0));
    expect(renderAvatarPresetSvg("bite", 12)).toBe(renderAvatarPresetSvg("bite", 2));
  });

  it("2D SVG는 그림자·그라데이션·순흑(#000000) 없이 투명 바탕으로 그린다", () => {
    for (const preset of listAvatarPresets()) {
      const svg = renderAvatarPresetSvg(preset.crew, preset.slug);
      expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">')).toBe(
        true,
      );
      expect(svg).not.toMatch(/gradient|filter|drop-shadow/i);
      expect(svg).not.toMatch(/#000000|#000\b/i);
    }
    expect(renderAvatarPresetSvg("bite", "donut")).toContain('fill-rule="evenodd"');
    expect(renderAvatarPresetSvg("bite", "donut").match(/fill-rule="evenodd"/g)).toHaveLength(2);
    const cheese2d = renderAvatarPresetSvg("bite", "cheese");
    expect(cheese2d).toContain("#FCE59A");
    expect(cheese2d).toContain("#F6D87B");
    expect(cheese2d).toContain("#EBC660");
    expect(cheese2d).toContain("#D9B349");
    expect(renderAvatarPresetSvg("glyph", "bang")).toContain("#FAF9FC");
  });

  it("픽셀 SVG 10종은 32×32 crispEdges 도트 매트릭스이고 그라데이션·순흑 없이 투명 바탕으로 그린다", () => {
    for (const preset of listAvatarPresets()) {
      const svg = renderAvatarPixelSvg(preset.crew, preset.slug);
      expect(svg).toBe(renderAvatarPresetSvg(preset.crew, preset.slug, { style: "pixel" }));
      expect(
        svg.startsWith(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${AVATAR_PIXEL_VIEWBOX}" shape-rendering="crispEdges">`,
        ),
      ).toBe(true);
      expect(svg).not.toMatch(/gradient|filter|drop-shadow/i);
      expect(svg).not.toMatch(/#000000|#000\b/i);
      const uri = avatarPixelDataUri({ crew: preset.crew, member: preset.slug });
      expect(uri).toBe(
        avatarPresetDataUri({ crew: preset.crew, member: preset.slug, style: "pixel" }),
      );
      expect(decodeURIComponent(uri.slice(uri.indexOf(",") + 1))).toBe(svg);
    }
    const onigiri = renderAvatarPixelSvg("bite", "onigiri");
    expect(onigiri).toContain("#D4CBB8");
    const cheese = renderAvatarPixelSvg("bite", "cheese");
    expect(cheese).toContain("#FCE59A");
    expect(cheese).toContain("#F6D87B");
    expect(cheese).toContain("#EBC660");
    expect(renderAvatarPixelSvg("glyph", "bang")).toContain("#FAF9FC");
    const picked = pickAvatar("member-17", "bite", { style: "pixel", bg: "#F4F4F5" });
    expect(picked.svg).toContain('<rect width="32" height="32" fill="#F4F4F5"/>');
    expect(picked.svg).toContain('shape-rendering="crispEdges"');
  });

  it("data URI는 인코딩한 2D SVG다", () => {
    const uri = avatarPresetDataUri({ crew: "bite", member: "mochi" });
    expect(uri.startsWith("data:image/svg+xml;charset=utf-8,")).toBe(true);
    const svg = decodeURIComponent(uri.slice(uri.indexOf(",") + 1));
    expect(svg).toBe(renderAvatarPresetSvg("bite", "mochi"));
    expect(avatarPresetDataUri({})).toBe(avatarPresetDataUri({ seed: "  " }));
  });

  it("오니기리 2D SVG는 밝은 배경 구분용 윤곽을 포함한다", () => {
    const svg = renderAvatarPresetSvg("bite", "onigiri");
    expect(svg).toContain('stroke="#D4CBB8"');
    expect(svg).toContain('fill="#F0ECE3"');
  });

  it("선택형 bg 옵션은 지정했을 때만 배경 사각형을 추가한다", () => {
    const withBg = renderAvatarPresetSvg("bite", "onigiri", { bg: "#F4F4F5" });
    expect(withBg).toContain('<rect width="128" height="128" fill="#F4F4F5"/>');

    const picked = pickAvatar("member-17", "bite", { bg: " #EFECE6 " });
    expect(picked.svg).toContain('<rect width="128" height="128" fill="#EFECE6"/>');

    const uri = avatarPresetDataUri({ crew: "bite", member: "onigiri", bg: "#E9ECF2" });
    expect(decodeURIComponent(uri.slice(uri.indexOf(",") + 1))).toContain(
      '<rect width="128" height="128" fill="#E9ECF2"/>',
    );

    expect(renderAvatarPresetSvg("bite", "mochi", { bg: "   " })).not.toContain(
      '<rect width="128" height="128"',
    );
    expect(renderAvatarPresetSvg("bite", "mochi", { bg: 'red" onclick="alert(1)' })).not.toContain(
      '<rect width="128" height="128"',
    );
    expect(renderAvatarPresetSvg("bite", "mochi", { bg: "<script>" })).not.toContain(
      '<rect width="128" height="128"',
    );
  });
});
