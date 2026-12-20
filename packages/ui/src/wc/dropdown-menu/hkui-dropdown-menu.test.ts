import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "../cdn";
import { axeViolations, mount } from "../shared/test-utils";
import type { HkuiDropdownMenu } from "./hkui-dropdown-menu";

afterEach(() => {
  document.body.replaceChildren();
});

const MARKUP = `<hkui-dropdown-menu label="작업">
  <option value="rename">이름 바꾸기</option>
  <option value="archive" disabled>보관</option>
  <hr />
  <option value="delete" data-color="danger">삭제</option>
</hkui-dropdown-menu>`;

const find = (hosts: Element[]) =>
  hosts.find((el) => el.localName === "hkui-dropdown-menu") as HkuiDropdownMenu;

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

describe("hkui-dropdown-menu", () => {
  it("option·hr을 항목과 구분선으로 그리고 메뉴 역할을 준다", async () => {
    const host = find(await mount(MARKUP));
    await host.updateComplete;
    const trigger = host.querySelector("button")!;
    const content = host.querySelector(".hkui-dropdown-menu-content")!;
    expect(trigger.className).toBe("hkui-button");
    expect(trigger.dataset.variant).toBe("outlined");
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    expect(content.getAttribute("role")).toBe("menu");
    expect(content.hasAttribute("hidden")).toBe(true);
    const items = host.querySelectorAll(".hkui-dropdown-menu-item");
    expect([...items].map((item) => item.getAttribute("role"))).toEqual([
      "menuitem",
      "menuitem",
      "menuitem",
    ]);
    expect(items[1].hasAttribute("data-disabled")).toBe(true);
    expect(items[2].getAttribute("data-color")).toBe("danger");
    expect(host.querySelector(".hkui-dropdown-menu-separator")!.getAttribute("role")).toBe(
      "separator",
    );
  });

  it("재질을 메뉴 면의 data 속성으로 옮긴다", async () => {
    const host = find(
      await mount(
        `<hkui-dropdown-menu label="작업" material="frost"><option value="rename">이름 바꾸기</option></hkui-dropdown-menu>`,
      ),
    );
    await host.updateComplete;
    expect(host.querySelector<HTMLElement>(".hkui-dropdown-menu-content")!.dataset.material).toBe(
      "frost",
    );
  });

  it("버튼을 눌러 열고, 항목을 고르면 select를 올리고 닫힌다", async () => {
    const host = find(await mount(MARKUP));
    await host.updateComplete;
    const picked: string[] = [];
    host.addEventListener("select", (event) =>
      picked.push((event as CustomEvent<{ value: string }>).detail.value),
    );
    await userEvent.click(host.querySelector("button")!);
    await host.updateComplete;
    const content = host.querySelector<HTMLElement>(".hkui-dropdown-menu-content")!;
    expect(content.hidden).toBe(false);
    await userEvent.click(host.querySelector('[data-value="delete"]')!);
    await host.updateComplete;
    expect(picked).toEqual(["delete"]);
    expect(content.hidden).toBe(true);
  });

  it("방향키로 항목을 옮기며 비활성 항목은 건너뛴다", async () => {
    const host = find(await mount(MARKUP));
    await host.updateComplete;
    host.querySelector("button")!.focus();
    await userEvent.keyboard("{ArrowDown}");
    await host.updateComplete;
    await nextFrame();
    const highlighted = () =>
      host.querySelector<HTMLElement>(".hkui-dropdown-menu-item[data-highlighted]")?.dataset.value;
    expect(highlighted()).toBe("rename");
    await userEvent.keyboard("{ArrowDown}");
    await host.updateComplete;
    expect(highlighted()).toBe("delete");
  });

  it("문서의 다른 곳으로 옮겨 붙여도 다시 열고 고를 수 있다", async () => {
    const host = find(await mount(`${MARKUP}<section aria-label="옮길 곳"></section>`));
    await host.updateComplete;
    document.querySelector("section")!.append(host);
    await host.updateComplete;
    const picked: string[] = [];
    host.addEventListener("select", (event) =>
      picked.push((event as CustomEvent<{ value: string }>).detail.value),
    );
    await userEvent.click(host.querySelector("button")!);
    await host.updateComplete;
    const content = host.querySelector<HTMLElement>(".hkui-dropdown-menu-content")!;
    expect(content.hidden).toBe(false);
    await userEvent.click(host.querySelector('[data-value="rename"]')!);
    await host.updateComplete;
    expect(picked).toEqual(["rename"]);
    expect(content.hidden).toBe(true);
  });

  it("열린 상태에서 접근성 규칙 위반이 없다", async () => {
    const host = find(await mount(MARKUP));
    await host.updateComplete;
    host.show();
    await host.updateComplete;
    expect(await axeViolations()).toEqual([]);
  });

  it("option의 data-icon·data-shortcut을 앞 아이콘과 뒤 단축키로 그린다", async () => {
    const host = find(
      await mount(`<hkui-dropdown-menu label="작업">
        <option value="rename" data-shortcut="F2" data-icon='<svg class="my-icon" viewBox="0 0 24 24"></svg>'>이름 바꾸기</option>
        <option value="copy">복사</option>
      </hkui-dropdown-menu>`),
    );
    host.show();
    await host.updateComplete;
    await nextFrame();
    const [rename, copy] = host.querySelectorAll<HTMLElement>(".hkui-dropdown-menu-item");
    const icon = rename.querySelector<HTMLElement>(".hkui-dropdown-menu-icon")!;
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.querySelector("svg.my-icon")).not.toBeNull();
    expect(rename.querySelector(".hkui-dropdown-menu-label")!.textContent).toBe("이름 바꾸기");
    const shortcut = rename.querySelector<HTMLElement>(".hkui-dropdown-menu-shortcut")!;
    expect(shortcut.textContent).toBe("F2");
    expect(shortcut.getBoundingClientRect().right).toBeGreaterThan(
      rename.querySelector(".hkui-dropdown-menu-label")!.getBoundingClientRect().right,
    );
    // 글만 둔 항목은 그대로 글만 둔다.
    expect(copy.children).toHaveLength(0);
    expect(copy.textContent?.trim()).toBe("복사");
    expect(await axeViolations()).toEqual([]);
  });

  it("presentation='sheet'면 하단 시트 표식을 달고 가림막을 누르면 닫힌다", async () => {
    const host = find(
      await mount(`<hkui-dropdown-menu label="작업" presentation="sheet">
        <option value="rename">이름 바꾸기</option>
        <option value="delete" data-color="danger">삭제</option>
      </hkui-dropdown-menu>`),
    );
    await host.updateComplete;
    await userEvent.click(host.querySelector("button")!);
    await host.updateComplete;
    const positioner = host.querySelector<HTMLElement>(".hkui-dropdown-menu-positioner")!;
    const content = host.querySelector<HTMLElement>(".hkui-dropdown-menu-content")!;
    expect(positioner.hasAttribute("data-sheet")).toBe(true);
    expect(positioner.hasAttribute("data-open")).toBe(true);
    expect(positioner.hasAttribute("data-hkui-sheet-open")).toBe(true);
    expect(content.hidden).toBe(false);
    // 가림막 자체를 누르면 닫힌다.
    positioner.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    positioner.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await nextFrame();
    await host.updateComplete;
    expect(content.hidden).toBe(true);
    expect(positioner.hasAttribute("data-open")).toBe(false);
  });
});
