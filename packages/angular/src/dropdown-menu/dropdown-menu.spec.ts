import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import axe from "axe-core";
import { userEvent } from "vitest/browser";
import { HkuiDropdownMenu, type DropdownMenuItem } from "./dropdown-menu";

@Component({
  imports: [HkuiDropdownMenu],
  template: `<main>
    <hkui-dropdown-menu
      label="작업"
      material="frost"
      depth="raised"
      presentation="popover"
      [items]="items"
      (itemSelected)="picked.push($event)"
    />
  </main>`,
})
class Host {
  readonly picked: string[] = [];
  readonly items: (DropdownMenuItem | "separator")[] = [
    { value: "rename", label: "이름 바꾸기" },
    { value: "archive", label: "보관", disabled: true },
    "separator",
    { value: "delete", label: "삭제", color: "danger" },
  ];
}

@Component({
  imports: [HkuiDropdownMenu],
  template: `<main><hkui-dropdown-menu label="작업" [items]="items" /></main>`,
})
class IconHost {
  readonly items: (DropdownMenuItem | "separator")[] = [
    {
      value: "rename",
      label: "이름 바꾸기",
      icon: '<svg class="mine" viewBox="0 0 24 24"></svg>',
      shortcut: "F2",
    },
    { value: "copy", label: "복사" },
  ];
}

// 메뉴 기계는 이벤트를 다음 마이크로태스크에서 처리하므로, 잠시 기다린 뒤 다시 그린다.
const settle = async (fixture: { detectChanges(): void; whenStable(): Promise<unknown> }) => {
  await new Promise((resolve) => setTimeout(resolve, 30));
  fixture.detectChanges();
  await fixture.whenStable();
};

async function setup() {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  await settle(fixture);
  const element = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    element,
    trigger: element.querySelector("button")!,
    positioner: element.querySelector<HTMLElement>(".hkui-dropdown-menu-positioner")!,
    content: element.querySelector<HTMLElement>(".hkui-dropdown-menu-content")!,
    items: () => [...element.querySelectorAll<HTMLElement>(".hkui-dropdown-menu-item")],
  };
}

describe("HkuiDropdownMenu", () => {
  afterEach(() => document.body.replaceChildren());

  it("디자인 시스템 마크업으로 항목·구분선을 그리고 메뉴 역할을 준다", async () => {
    const { element, trigger, content, items } = await setup();
    expect(trigger.className).toContain("hkui-button");
    expect(trigger.dataset["variant"]).toBe("outlined");
    expect(trigger.getAttribute("aria-haspopup")).toBe("menu");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(content.getAttribute("role")).toBe("menu");
    expect(content.dataset["material"]).toBe("frost");
    expect(content.dataset["depth"]).toBe("raised");
    expect(content.hidden).toBe(true);
    expect(items().map((item) => item.getAttribute("role"))).toEqual([
      "menuitem",
      "menuitem",
      "menuitem",
    ]);
    expect(items()[1].hasAttribute("data-disabled")).toBe(true);
    expect(items()[2].dataset["color"]).toBe("danger");
    expect(element.querySelector(".hkui-dropdown-menu-separator")!.getAttribute("role")).toBe(
      "separator",
    );
  });

  it("버튼을 눌러 열고, 항목을 고르면 값을 보내고 닫힌다", async () => {
    const { fixture, element, trigger, positioner, content, items } = await setup();
    await userEvent.click(trigger);
    await settle(fixture);
    expect(content.hidden).toBe(false);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    // 위치는 기계가 Floating UI로 계산해 틀에 넣는다.
    expect(positioner.style.position).not.toBe("");
    expect((await axe.run(element)).violations).toEqual([]);

    await userEvent.click(items()[2]);
    await settle(fixture);
    expect(fixture.componentInstance.picked).toEqual(["delete"]);
    expect(content.hidden).toBe(true);
  });

  it("방향키로 항목을 옮기며 비활성 항목은 건너뛰고, Enter로 고른다", async () => {
    const { fixture, trigger, items } = await setup();
    trigger.focus();
    await userEvent.keyboard("{ArrowDown}");
    await settle(fixture);
    expect(items()[0].hasAttribute("data-highlighted")).toBe(true);
    await userEvent.keyboard("{ArrowDown}");
    await settle(fixture);
    expect(items()[2].hasAttribute("data-highlighted")).toBe(true);
    await userEvent.keyboard("{Enter}");
    await settle(fixture);
    expect(fixture.componentInstance.picked).toEqual(["delete"]);
  });

  it("항목의 icon·shortcut을 앞 아이콘과 뒤 단축키로 그리고, 글만 둔 항목은 그대로 둔다", async () => {
    const fixture = TestBed.createComponent(IconHost);
    document.body.append(fixture.nativeElement);
    await settle(fixture);
    const element = fixture.nativeElement as HTMLElement;
    const [rename, copy] = element.querySelectorAll<HTMLElement>(".hkui-dropdown-menu-item");
    const icon = rename.querySelector<HTMLElement>(".hkui-dropdown-menu-icon")!;
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.querySelector("svg.mine")).not.toBeNull();
    expect(rename.querySelector(".hkui-dropdown-menu-label")!.textContent).toBe("이름 바꾸기");
    expect(rename.querySelector(".hkui-dropdown-menu-shortcut")!.textContent).toBe("F2");
    expect(copy.children).toHaveLength(0);
    expect(copy.textContent?.trim()).toBe("복사");
    fixture.destroy();
  });

  it("presentation='sheet'면 하단 시트로 열리고 가림막을 누르면 닫힌다", async () => {
    @Component({
      imports: [HkuiDropdownMenu],
      template: `<main>
        <hkui-dropdown-menu label="작업" presentation="sheet" [items]="items" />
      </main>`,
    })
    class SheetHost {
      readonly items: (DropdownMenuItem | "separator")[] = [
        { value: "rename", label: "이름 바꾸기" },
        { value: "delete", label: "삭제", color: "danger" },
      ];
    }
    const fixture = TestBed.createComponent(SheetHost);
    document.body.append(fixture.nativeElement);
    await settle(fixture);
    const element = fixture.nativeElement as HTMLElement;
    const trigger = element.querySelector("button")!;
    const positioner = element.querySelector<HTMLElement>(".hkui-dropdown-menu-positioner")!;
    const content = element.querySelector<HTMLElement>(".hkui-dropdown-menu-content")!;
    await userEvent.click(trigger);
    await settle(fixture);
    expect(positioner.hasAttribute("data-sheet")).toBe(true);
    expect(positioner.hasAttribute("data-open")).toBe(true);
    expect(positioner.hasAttribute("data-hkui-sheet-open")).toBe(true);
    expect(content.hidden).toBe(false);
    positioner.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    positioner.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await settle(fixture);
    expect(content.hidden).toBe(true);
    fixture.destroy();
  });
});
