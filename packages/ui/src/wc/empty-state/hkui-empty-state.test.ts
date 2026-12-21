import { afterEach, describe, expect, it } from "vitest";
import "../cdn";
import { axeViolations, mount } from "../shared/test-utils";
import type { HkuiEmptyState } from "./hkui-empty-state";

afterEach(() => {
  document.body.replaceChildren();
});

// 테스트용 그림. 외부 주소 없이 늘 불러와지도록 작은 SVG를 문서 안에 넣는다.
const ART =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="427"><rect width="640" height="427" fill="#888"/></svg>',
  );

const MARKUP = `<hkui-empty-state>
  <div slot="illustration" data-art="drawing"><img src="${ART}" alt="" /></div>
  <h2>아직 프로젝트가 없습니다</h2>
  <p>첫 프로젝트를 만들어 팀과 일정을 정리해 보세요.</p>
  <div slot="actions">
    <hkui-button color="brand">새 프로젝트</hkui-button>
    <hkui-button variant="outlined">가져오기</hkui-button>
  </div>
</hkui-empty-state>`;

const box = (host: Element) => host.querySelector<HTMLElement>(".hkui-empty-state")!;

describe("hkui-empty-state", () => {
  it("안쪽 상자에 그림·제목·설명·동작을 그대로 옮긴다", async () => {
    const [host] = await mount(MARKUP);
    const body = box(host);
    expect(getComputedStyle(host).display).toBe("contents");
    expect(body.dataset.size).toBeUndefined();
    expect(
      [...body.children].map((child) => child.getAttribute("slot") ?? child.localName),
    ).toEqual(["illustration", "h2", "p", "actions"]);
    expect(body.querySelectorAll("hkui-button")).toHaveLength(2);
  });

  it("그림·글·동작을 가운데 세로로 쌓고, 그림은 크기마다 정한 폭을 넘지 않는다", async () => {
    const [host] = await mount(MARKUP);
    const body = box(host);
    const style = getComputedStyle(body);
    expect(style.display).toBe("flex");
    expect(style.flexDirection).toBe("column");
    expect(style.textAlign).toBe("center");
    const image = body.querySelector("img")!;
    await image.decode();
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(image.getBoundingClientRect().width).toBeCloseTo(12.5 * rem, 0);
    const actions = getComputedStyle(body.querySelector('[slot="actions"]')!);
    expect(actions.display).toBe("flex");
    expect(actions.justifyContent).toBe("center");
    expect(await axeViolations()).toEqual([]);
  });

  it("size를 data-size로 옮기고, 바꾸면 그림 폭도 바뀐다", async () => {
    const [host] = (await mount(MARKUP)) as HkuiEmptyState[];
    const image = box(host).querySelector("img")!;
    await image.decode();
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    for (const [size, width] of [
      ["s", 8],
      ["l", 16],
    ] as const) {
      host.size = size;
      await host.updateComplete;
      expect(box(host).dataset.size).toBe(size);
      expect(image.getBoundingClientRect().width).toBeCloseTo(width * rem, 0);
    }
  });

  it("픽셀아트 그림은 픽셀 결을 지키고, 다크 컬러 스킴에서 드로잉 그림만 밝게 뒤집는다", async () => {
    // 글자 대비를 재도록 영역마다 그 컬러 스킴의 바탕을 깐다.
    const surface = 'style="background: var(--hkui-sys-color-surface-default)"';
    await mount(`<section data-hkui-color-scheme="dark" ${surface}>
  <hkui-empty-state><div slot="illustration" data-art="drawing"><img src="${ART}" alt="" /></div><h2>검색 결과가 없습니다</h2></hkui-empty-state>
  <hkui-empty-state><div slot="illustration" data-art="pixel-8bit"><img src="${ART}" alt="" /></div><h2>페이지를 찾을 수 없습니다</h2></hkui-empty-state>
  <div data-hkui-color-scheme="light" ${surface}>
    <hkui-empty-state><div slot="illustration" data-art="drawing"><img src="${ART}" alt="" /></div><h2>선택한 항목이 없습니다</h2></hkui-empty-state>
  </div>
</section>`);
    const [drawing, pixel, light] = [...document.querySelectorAll("img")].map((image) =>
      getComputedStyle(image),
    );
    expect(drawing.filter).toContain("invert");
    expect(pixel.filter).toBe("none");
    expect(pixel.imageRendering).toBe("pixelated");
    expect(light.filter).toBe("none");
    expect(await axeViolations()).toEqual([]);
  });

  it("그림 없이 아이콘과 글만 두어도 접근성 규칙 위반이 없다", async () => {
    const [host] = await mount(`<hkui-empty-state size="s">
  <svg slot="illustration" aria-hidden="true" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /></svg>
  <strong>검색 결과가 없습니다</strong>
  <p>다른 검색어로 다시 찾아보세요.</p>
</hkui-empty-state>`);
    const body = box(host);
    const icon = body.querySelector("svg")!;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(icon.getBoundingClientRect().width).toBeCloseTo(2.5 * rem, 0);
    expect(getComputedStyle(body.querySelector("strong")!).fontWeight).toBe("600");
    expect(await axeViolations()).toEqual([]);
  });

  it("글만 두어도 가운데 놓이고 접근성 규칙 위반이 없다", async () => {
    const [host] = await mount(
      `<hkui-empty-state><h2>알림이 없습니다</h2><p>새 소식이 오면 여기에 모입니다.</p></hkui-empty-state>`,
    );
    const body = box(host);
    expect(body.children).toHaveLength(2);
    expect(getComputedStyle(body.querySelector("p")!).maxWidth).not.toBe("none");
    expect(await axeViolations()).toEqual([]);
  });

  it("scene을 주면 라인 필드 SVG가 배경으로 깔리고 color와 scene 변경에 반응한다", async () => {
    const [host] = (await mount(
      `<hkui-empty-state scene="empty" color="success"><h2>비어 있습니다</h2><p>첫 항목을 만들어 보세요.</p></hkui-empty-state>`,
    )) as HkuiEmptyState[];
    const body = box(host);
    expect(body.dataset.color).toBe("success");
    const slot = body.querySelector<HTMLElement>('[slot="illustration"][data-art="line-field"]')!;
    expect(slot).not.toBeNull();
    expect(getComputedStyle(slot).position).toBe("absolute");
    expect(slot.querySelector("svg.hkui-empty-state-canvas")).not.toBeNull();
    expect(body.querySelector("h2")?.textContent).toBe("비어 있습니다");

    host.scene = "offline";
    host.color = "warning";
    await host.updateComplete;
    expect(body.dataset.color).toBe("warning");
    expect(body.querySelector("svg.hkui-empty-state-canvas")?.innerHTML).toContain(
      "translate(360, 74)",
    );
    expect(body.querySelector("h2")?.textContent).toBe("비어 있습니다");
    expect(await axeViolations()).toEqual([]);
  });
});
