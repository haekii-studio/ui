import { afterEach, describe, expect, it } from "vitest";
import "../cdn";
import { axeViolations, mount } from "../shared/test-utils";
import type { HkuiSelect } from "./hkui-select";

afterEach(() => {
  document.body.replaceChildren();
});

const MARKUP = `<hkui-select size="s">
  <select name="status" aria-label="상태">
    <option value="todo">할 일</option>
    <option value="doing" selected>진행 중</option>
    <option value="done" disabled>완료</option>
  </select>
</hkui-select>`;

describe("hkui-select", () => {
  it("쓰는 쪽이 둔 select를 그대로 두고 모양 클래스와 크기만 입힌다", async () => {
    const [host] = (await mount(MARKUP)) as [HkuiSelect];
    const select = host.querySelector("select")!;
    expect(host.children).toHaveLength(1);
    expect(select.className).toBe("hkui-select");
    expect(select.name).toBe("status");
    expect(select.getAttribute("aria-label")).toBe("상태");
    expect(select.dataset.size).toBe("s");
    expect([...select.options].map((option) => option.value)).toEqual(["todo", "doing", "done"]);
    expect(host.value).toBe("doing");
  });

  it("크기·스타일·표시 방식을 바꾸면 안쪽 select가 따라간다", async () => {
    const [host] = (await mount(MARKUP)) as [HkuiSelect];
    const select = host.querySelector("select")!;
    host.size = "l";
    host.variant = "filled";
    host.presentation = "sheet";
    await host.updateComplete;
    expect(select.dataset.size).toBe("l");
    expect(select.dataset.variant).toBe("filled");
    expect(select.dataset.presentation).toBe("sheet");
  });

  it("고르면 브라우저 change가 태그까지 올라오고, value를 바꾸면 선택이 따라간다", async () => {
    const [host] = (await mount(MARKUP)) as [HkuiSelect];
    const select = host.querySelector("select")!;
    let changed = "";
    host.addEventListener("change", () => (changed = host.value ?? ""));
    select.value = "todo";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    expect(changed).toBe("todo");
    host.value = "doing";
    expect(select.value).toBe("doing");
  });

  it("폼으로 고른 값이 제출된다", async () => {
    await mount(`<form>${MARKUP}</form>`);
    const data = new FormData(document.querySelector("form")!);
    expect(data.get("status")).toBe("doing");
  });

  it("접근성 규칙 위반이 없다", async () => {
    await mount(MARKUP);
    expect(await axeViolations()).toEqual([]);
  });
});
