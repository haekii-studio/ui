import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "../cdn";
import { axeViolations, mount } from "../shared/test-utils";
import type { HkuiCombobox } from "./hkui-combobox";

afterEach(() => {
  document.body.replaceChildren();
});

const MARKUP = `<hkui-combobox>
  <input list="owner-options" name="owner" aria-label="담당자" placeholder="이름으로 찾기" />
  <datalist id="owner-options">
    <option value="kim">김하늘</option>
    <option value="lee">이바다</option>
    <option value="park">박구름</option>
    <option value="choi" disabled>최노을</option>
  </datalist>
</hkui-combobox>`;

const parts = (host: HTMLElement) => ({
  input: host.querySelector<HTMLInputElement>(".hkui-combobox-input")!,
  trigger: host.querySelector<HTMLButtonElement>(".hkui-combobox-trigger")!,
  content: host.querySelector<HTMLElement>(".hkui-combobox-content")!,
  items: () => [...host.querySelectorAll<HTMLElement>(".hkui-combobox-item")],
});

const settle = async (host: HkuiCombobox) => {
  await new Promise((resolve) => setTimeout(resolve, 50));
  await host.updateComplete;
};

describe("hkui-combobox", () => {
  it("입력은 콤보박스, 목록은 listbox 역할을 갖고 이름이 붙는다", async () => {
    const [host] = (await mount(MARKUP)) as [HkuiCombobox];
    await settle(host);
    const { input, content, items } = parts(host);
    expect(input.getAttribute("role")).toBe("combobox");
    expect(input.getAttribute("aria-label")).toBe("담당자");
    expect(input.placeholder).toBe("이름으로 찾기");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect(content.getAttribute("role")).toBe("listbox");
    expect(items().map((item) => item.textContent?.trim())).toEqual([
      "김하늘",
      "이바다",
      "박구름",
      "최노을",
    ]);
    expect(items()[3].hasAttribute("data-disabled")).toBe(true);
  });

  it("여는 버튼으로 목록이 열리고 닫힌다", async () => {
    const [host] = (await mount(MARKUP)) as [HkuiCombobox];
    await settle(host);
    const { input, trigger, content } = parts(host);
    await userEvent.click(trigger);
    await settle(host);
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(content.hidden).toBe(false);
    await userEvent.click(trigger);
    await settle(host);
    expect(input.getAttribute("aria-expanded")).toBe("false");
  });

  it("입력하면 목록이 좁혀지고, 방향키·Enter로 고르면 value와 change가 바뀐다", async () => {
    const [host] = (await mount(MARKUP)) as [HkuiCombobox];
    await settle(host);
    const { input, items } = parts(host);
    let changes = 0;
    host.addEventListener("change", () => changes++);
    await userEvent.click(input);
    await userEvent.keyboard("바다");
    await settle(host);
    expect(items().map((item) => item.textContent?.trim())).toEqual(["이바다"]);
    await userEvent.keyboard("{ArrowDown}{Enter}");
    await settle(host);
    expect(host.value).toBe("lee");
    expect(input.value).toBe("이바다");
    expect(changes).toBe(1);
  });

  it("맞는 항목이 없으면 빈 안내를 보인다", async () => {
    const [host] = (await mount(MARKUP)) as [HkuiCombobox];
    await settle(host);
    const { input } = parts(host);
    await userEvent.click(input);
    await userEvent.keyboard("없는이름");
    await settle(host);
    expect(host.querySelector(".hkui-combobox-empty")?.textContent?.trim()).toBe(
      "맞는 항목이 없습니다",
    );
  });

  it("열린 상태에서 접근성 규칙 위반이 없다", async () => {
    const [host] = (await mount(MARKUP)) as [HkuiCombobox];
    await settle(host);
    await userEvent.click(parts(host).trigger);
    await settle(host);
    expect(await axeViolations()).toEqual([]);
  });
  it("안쪽 기본 입력을 콤보박스로 바꾸고, 고른 값을 폼 이름으로 제출한다", async () => {
    await mount(`<form>${MARKUP.replace('name="owner"', 'name="owner" value="lee"')}</form>`);
    const host = document.querySelector("hkui-combobox")!;
    await settle(host);
    expect(host.querySelector("datalist")).toBeNull();
    expect(host.querySelectorAll("input:not([type=hidden])")).toHaveLength(1);
    expect(host.value).toBe("lee");
    expect(new FormData(document.querySelector("form")!).get("owner")).toBe("lee");
  });

  it("presentation='sheet'면 하단 시트 표식을 달고 입력과 선택이 그대로 동작한다", async () => {
    const [host] = (await mount(
      MARKUP.replace("<hkui-combobox>", '<hkui-combobox presentation="sheet">'),
    )) as [HkuiCombobox];
    await settle(host);
    const { trigger, content } = parts(host);
    const positioner = host.querySelector<HTMLElement>(".hkui-combobox-positioner")!;
    await userEvent.click(trigger);
    await settle(host);
    expect(positioner.hasAttribute("data-sheet")).toBe(true);
    expect(positioner.hasAttribute("data-open")).toBe(true);
    expect(content.hidden).toBe(false);
    await userEvent.click(trigger);
    await settle(host);
    expect(positioner.hasAttribute("data-open")).toBe(false);
  });
});
