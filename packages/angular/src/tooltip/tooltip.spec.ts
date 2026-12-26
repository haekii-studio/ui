import { Component, viewChild } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import axe from "axe-core";
import { userEvent } from "vitest/browser";
import { HkuiTooltip } from "./tooltip";

@Component({
  imports: [HkuiTooltip],
  template: `<main>
    <button type="button" aria-label="이름 바꾸기" hkuiTooltip="이름 바꾸기" tooltipDepth="raised">
      ✎
    </button>
  </main>`,
})
class Host {
  readonly tooltip = viewChild.required(HkuiTooltip);
}

// 툴팁 기계는 이벤트를 다음 마이크로태스크에서 처리하므로, 잠시 기다린 뒤 다시 그린다.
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
    button: element.querySelector("button")!,
    positioner: element.querySelector<HTMLElement>(".hkui-tooltip-positioner")!,
    tip: element.querySelector<HTMLElement>(".hkui-tooltip")!,
  };
}

describe("HkuiTooltip", () => {
  afterEach(() => document.body.replaceChildren());

  it("요소 바로 뒤에 위치 잡는 틀과 설명 면을 두고, 처음에는 숨겨 둔다", async () => {
    const { button, positioner, tip } = await setup();
    expect(button.nextElementSibling).toBe(positioner);
    expect(tip.parentElement).toBe(positioner);
    expect(tip.getAttribute("role")).toBe("tooltip");
    expect(tip.dataset["depth"]).toBe("raised");
    expect(tip.textContent).toBe("이름 바꾸기");
    expect(tip.hidden).toBe(true);
    expect(button.hasAttribute("aria-describedby")).toBe(false);
  });

  it("키보드 초점이 가면 tooltip을 띄워 aria-describedby로 잇고, Esc로 걷는다", async () => {
    const { fixture, button, tip } = await setup();
    await userEvent.tab();
    expect(document.activeElement).toBe(button);
    await settle(fixture);
    expect(tip.hidden).toBe(false);
    expect(button.getAttribute("aria-describedby")).toBe(tip.id);

    await userEvent.keyboard("{Escape}");
    await settle(fixture);
    expect(tip.hidden).toBe(true);
    expect(button.hasAttribute("aria-describedby")).toBe(false);
  });

  it("show()·hide()로 띄우고 걷으며, 띄운 상태에서 접근성 규칙 위반이 없다", async () => {
    const { fixture, element, button, positioner, tip } = await setup();
    fixture.componentInstance.tooltip().show();
    await settle(fixture);
    expect(tip.hidden).toBe(false);
    expect(button.getAttribute("aria-describedby")).toBe(tip.id);
    // 위치는 기계가 Floating UI로 계산해 틀에 넣는다.
    expect(positioner.style.position).not.toBe("");
    expect((await axe.run(element)).violations).toEqual([]);

    fixture.componentInstance.tooltip().hide();
    await settle(fixture);
    expect(tip.hidden).toBe(true);
  });

  it("없어지면 설명 면도 함께 지운다", async () => {
    const { fixture, element } = await setup();
    fixture.destroy();
    expect(element.querySelector(".hkui-tooltip-positioner")).toBeNull();
  });
});
