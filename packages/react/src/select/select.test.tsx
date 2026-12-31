import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { Select } from "./select";

describe("Select", () => {
  it("브라우저 기본 select에 디자인 시스템 클래스와 data 속성을 단다", async () => {
    const { container } = await render(
      <Select
        size="s"
        variant="filled"
        material="frost"
        depth="raised"
        name="status"
        aria-label="상태"
        defaultValue="doing"
      >
        <option value="todo">할 일</option>
        <option value="doing">진행 중</option>
      </Select>,
    );
    const select = container.querySelector("select")!;
    expect(select.className).toBe("hkui-select");
    expect(select.dataset.size).toBe("s");
    expect(select.dataset.variant).toBe("filled");
    expect(select.dataset.material).toBe("frost");
    expect(select.dataset.depth).toBe("raised");
    expect(select.value).toBe("doing");
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("plain 스타일과 presentation 속성을 data 속성으로 단다", async () => {
    const { container } = await render(
      <Select variant="plain" presentation="sheet" aria-label="분류" defaultValue="todo">
        <option value="todo">할 일</option>
      </Select>,
    );
    const select = container.querySelector("select")!;
    expect(select.dataset.variant).toBe("plain");
    expect(select.dataset.presentation).toBe("sheet");
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("좁은 폭에서 긴 선택 값이 있어도 닫힌 선택 칸은 한 줄 말줄임으로 유지한다", async () => {
    const longLabel = "anthropic/claude-3-7-sonnet-20250219-extended-thinking-preview-model";
    const { container } = await render(
      <div style={{ width: "180px" }}>
        <Select aria-label="모델" defaultValue="long">
          <option value="short">짧음</option>
          <option value="long">{longLabel}</option>
        </Select>
      </div>,
    );
    const select = container.querySelector("select")!;
    const style = getComputedStyle(select);
    expect(style.whiteSpace).toBe("nowrap");
    expect(style.overflow).toBe("hidden");
    expect(select.value).toBe("long");
    const selectedContent = select.querySelector("selectedcontent");
    if (selectedContent) {
      const inner = getComputedStyle(selectedContent);
      expect(inner.whiteSpace).toBe("nowrap");
      expect(inner.overflow).toBe("hidden");
      expect(inner.textOverflow).toBe("ellipsis");
    } else {
      expect(style.textOverflow).toBe("ellipsis");
    }
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(select.getBoundingClientRect().height).toBeCloseTo(2 * rem, 1);
    expect(select.getBoundingClientRect().width).toBeCloseTo(180, 1);
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("비-iOS 터치(data-hkui-pointer=coarse)에서 높이는 1.3125배, 글자는 1.125배로 커지고 16px로 강제되지 않는다", async () => {
    const { container } = await render(
      <div data-hkui-pointer="coarse">
        <Select size="m" aria-label="기본 선택" defaultValue="a">
          <option value="a">옵션 A</option>
        </Select>
        <Select size="s" aria-label="작은 선택" defaultValue="a">
          <option value="a">옵션 A</option>
        </Select>
      </div>,
    );
    const [medium, small] = [...container.querySelectorAll("select")];
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(parseFloat(getComputedStyle(medium).fontSize)).toBeCloseTo(0.8125 * 1.125 * rem, 1);
    expect(parseFloat(getComputedStyle(small).fontSize)).toBeCloseTo(0.75 * 1.125 * rem, 1);
    expect(medium.getBoundingClientRect().height).toBeCloseTo(2 * 1.3125 * rem, 1);
  });

  it("scale=90의 xs에서도 min-block-size 하한 없이 21.6px로 줄고 line-height는 1이다", async () => {
    const { container } = await render(
      <div data-hkui-scale="90">
        <Select size="xs" aria-label="아주 작은 선택" defaultValue="a">
          <option value="a">옵션 A</option>
        </Select>
      </div>,
    );
    const select = container.querySelector("select")!;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(select.getBoundingClientRect().height).toBeCloseTo(1.5 * 0.9 * rem, 1);
    expect(getComputedStyle(select).lineHeight).toBe(getComputedStyle(select).fontSize);
  });

  it("invalid·warning·valid 속성을 DOM에 반영한다", async () => {
    const { container } = await render(
      <div>
        <Select invalid aria-label="오류 선택" defaultValue="a">
          <option value="a">옵션 A</option>
        </Select>
        <Select warning aria-label="경고 선택" defaultValue="a">
          <option value="a">옵션 A</option>
        </Select>
        <Select valid aria-label="성공 선택" defaultValue="a">
          <option value="a">옵션 A</option>
        </Select>
      </div>,
    );
    const [err, warn, ok] = [...container.querySelectorAll("select")];
    expect(err.getAttribute("aria-invalid")).toBe("true");
    expect(warn.hasAttribute("data-warning")).toBe(true);
    expect(ok.hasAttribute("data-valid")).toBe(true);
  });
});
