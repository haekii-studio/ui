import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { DropdownMenu, type DropdownMenuItem } from "./dropdown-menu";

const ITEMS: (DropdownMenuItem | "separator")[] = [
  { value: "rename", label: "이름 바꾸기" },
  { value: "archive", label: "보관", disabled: true },
  "separator",
  { value: "delete", label: "삭제", color: "danger" },
];

describe("DropdownMenu", () => {
  it("재질과 입체감을 메뉴 면에 단고, 부분 테마 영역 안에 있으면 면도 그 안에 그린다", async () => {
    const screen = await render(
      <div data-hkui-theme="neutral">
        <DropdownMenu label="작업" items={ITEMS} material="frost" depth="raised" />
      </div>,
    );
    await screen.getByRole("button", { name: "작업" }).click();
    const menu = screen.getByRole("menu").element() as HTMLElement;
    expect(menu.dataset.material).toBe("frost");
    expect(menu.dataset.depth).toBe("raised");
    expect(menu.closest("[data-hkui-theme]")).not.toBeNull();
  });

  it("버튼을 눌러 열고, 항목을 고르면 값을 알리고 닫힌다", async () => {
    const picked: string[] = [];
    const screen = await render(
      <DropdownMenu label="작업" items={ITEMS} onSelect={(value) => picked.push(value)} />,
    );
    const trigger = screen.getByRole("button", { name: "작업" });
    expect(trigger.element().className).toBe("hkui-button");
    await trigger.click();
    const menu = screen.getByRole("menu");
    await expect.element(menu).toBeVisible();
    expect(menu.element().className).toBe("hkui-dropdown-menu-content");
    const archive = screen.getByRole("menuitem", { name: "보관" }).element();
    expect(archive.hasAttribute("data-disabled")).toBe(true);
    const remove = screen.getByRole("menuitem", { name: "삭제" });
    expect(remove.element().getAttribute("data-color")).toBe("danger");
    expect(document.querySelector('[role="separator"]')!.className).toBe(
      "hkui-dropdown-menu-separator",
    );
    // 메뉴 면은 body 바로 아래에 그려지므로 그 면과 여는 버튼을 따로 검사한다.
    expect((await axe.run(menu.element())).violations).toEqual([]);
    expect((await axe.run(screen.container)).violations).toEqual([]);
    await remove.click();
    expect(picked).toEqual(["delete"]);
    await expect.element(menu).not.toBeInTheDocument();
  });

  it("방향키로 가리킨 항목에 data-highlighted를 붙인다", async () => {
    const screen = await render(<DropdownMenu label="작업" items={ITEMS} />);
    await screen.getByRole("button", { name: "작업" }).click();
    await userEvent.keyboard("{ArrowDown}");
    await expect
      .element(screen.getByRole("menuitem", { name: "이름 바꾸기" }))
      .toHaveAttribute("data-highlighted");
  });

  it("항목의 icon·shortcut을 앞 아이콘과 뒤 단축키로 그리고, 글만 둔 항목은 그대로 둔다", async () => {
    const screen = await render(
      <DropdownMenu
        label="작업"
        items={[
          {
            value: "rename",
            label: "이름 바꾸기",
            icon: <svg className="my-icon" />,
            shortcut: "F2",
          },
          { value: "copy", label: "복사" },
        ]}
      />,
    );
    await screen.getByRole("button", { name: "작업" }).click();
    const menu = screen.getByRole("menu").element() as HTMLElement;
    const [rename, copy] = menu.querySelectorAll<HTMLElement>(".hkui-dropdown-menu-item");
    const icon = rename.querySelector<HTMLElement>(".hkui-dropdown-menu-icon")!;
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.querySelector("svg.my-icon")).not.toBeNull();
    expect(rename.querySelector(".hkui-dropdown-menu-label")!.textContent).toBe("이름 바꾸기");
    expect(rename.querySelector(".hkui-dropdown-menu-shortcut")!.textContent).toBe("F2");
    expect(copy.children).toHaveLength(0);
    expect(copy.textContent).toBe("복사");
    expect((await axe.run(menu)).violations).toEqual([]);
  });

  it("presentation='sheet'면 하단 시트로 열리고 가림막을 누르면 닫힌다", async () => {
    const screen = await render(<DropdownMenu label="작업" items={ITEMS} presentation="sheet" />);
    await screen.getByRole("button", { name: "작업" }).click();
    const menu = screen.getByRole("menu").element() as HTMLElement;
    const positioner = menu.parentElement!;
    expect(positioner.hasAttribute("data-sheet")).toBe(true);
    expect(positioner.hasAttribute("data-open")).toBe(true);
    expect(positioner.hasAttribute("data-hkui-sheet-open")).toBe(true);
    positioner.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    positioner.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await expect.element(screen.getByRole("menu")).not.toBeInTheDocument();
  });

  it("메뉴 항목의 기본 높이가 2rem(32px)이다", async () => {
    const screen = await render(<DropdownMenu label="작업" items={ITEMS} presentation="popover" />);
    await screen.getByRole("button", { name: "작업" }).click();
    const item = screen.getByRole("menuitem", { name: "이름 바꾸기" }).element() as HTMLElement;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    // @starting-style의 scale 진입 전환이 끝난 최종 높이를 검증한다.
    await vi.waitFor(() => expect(item.getBoundingClientRect().height).toBeCloseTo(2 * rem, 1));
  });
});
