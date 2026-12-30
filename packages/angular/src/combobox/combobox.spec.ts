import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { userEvent } from "vitest/browser";
import { HkuiCombobox } from "./combobox";

@Component({
  imports: [HkuiCombobox],
  template: `<hkui-combobox
    label="담당자"
    name="owner"
    size="s"
    material="frost"
    depth="raised"
    presentation="popover"
    [options]="options"
    [(value)]="value"
  />`,
})
class Host {
  readonly options = [
    { value: "kim", label: "김하늘" },
    { value: "lee", label: "이바다" },
    { value: "park", label: "박구름" },
  ];
  readonly value = signal<string | undefined>(undefined);
}

// 테스트 틀은 이벤트 뒤에 화면을 저절로 다시 그리지 않으므로 직접 그린다.
const settle = async (fixture: { detectChanges(): void; whenStable(): Promise<unknown> }) => {
  await new Promise((resolve) => setTimeout(resolve, 30));
  fixture.detectChanges();
  await fixture.whenStable();
};

describe("HkuiCombobox", () => {
  it("디자인 시스템 마크업과 이름을 갖고, 여는 버튼으로 목록이 열린다", async () => {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    const input = element.querySelector<HTMLInputElement>(".hkui-combobox-input")!;
    const trigger = element.querySelector<HTMLButtonElement>(".hkui-combobox-trigger")!;
    const root = element.querySelector<HTMLElement>(".hkui-combobox")!;
    expect(root.dataset["size"]).toBe("s");
    expect(root.dataset["depth"]).toBe("raised");
    expect(element.querySelector<HTMLElement>(".hkui-combobox-content")!.dataset["material"]).toBe(
      "frost",
    );
    expect(input.getAttribute("role")).toBe("combobox");
    expect(input.getAttribute("aria-label")).toBe("담당자");
    expect(input.hasAttribute("aria-labelledby")).toBe(false);
    expect(trigger.getAttribute("aria-label")).toBe("목록 열기");
    expect(trigger.dataset["state"]).toBe("closed");
    await userEvent.click(trigger);
    await settle(fixture);
    expect(trigger.dataset["state"]).toBe("open");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    expect(trigger.getAttribute("aria-label")).toBe("목록 닫기");
    expect(element.querySelectorAll(".hkui-combobox-item").length).toBe(3);
    // 목록 위치는 기계가 Floating UI로 계산해 틀에 넣는다.
    const positioner = element.querySelector<HTMLElement>(".hkui-combobox-positioner")!;
    expect(positioner.style.position).not.toBe("");
    expect(element.querySelector<HTMLElement>(".hkui-combobox-content")!.hidden).toBe(false);
  });

  it("입력하면 목록이 좁혀지고, 고르면 값이 바뀌어 입력에 이름이 보인다", async () => {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    const input = element.querySelector<HTMLInputElement>(".hkui-combobox-input")!;
    await userEvent.click(input);
    await userEvent.keyboard("바다");
    await settle(fixture);
    const items = [...element.querySelectorAll<HTMLElement>(".hkui-combobox-item")];
    expect(items.map((item) => item.textContent?.trim())).toEqual(["이바다"]);
    await userEvent.click(items[0]);
    await settle(fixture);
    expect(fixture.componentInstance.value()).toBe("lee");
    expect(input.value).toBe("이바다");
    expect(element.querySelector<HTMLInputElement>('input[type="hidden"]')!.value).toBe("lee");
  });

  it("바깥에서 값을 바꾸면 입력에 그 이름이 보인다", async () => {
    const fixture = TestBed.createComponent(Host);
    await settle(fixture);
    const element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    fixture.componentInstance.value.set("park");
    await settle(fixture);
    expect(element.querySelector<HTMLInputElement>(".hkui-combobox-input")!.value).toBe("박구름");
  });

  it("presentation='sheet'면 하단 시트 표식을 단다", async () => {
    @Component({
      imports: [HkuiCombobox],
      template: `<hkui-combobox label="담당자" presentation="sheet" [options]="options" />`,
    })
    class SheetHost {
      readonly options = [
        { value: "kim", label: "김하늘" },
        { value: "lee", label: "이바다" },
      ];
    }
    const fixture = TestBed.createComponent(SheetHost);
    await settle(fixture);
    const element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    await userEvent.click(element.querySelector<HTMLButtonElement>(".hkui-combobox-trigger")!);
    await settle(fixture);
    const positioner = element.querySelector<HTMLElement>(".hkui-combobox-positioner")!;
    expect(positioner.hasAttribute("data-sheet")).toBe(true);
    expect(positioner.hasAttribute("data-open")).toBe(true);
    fixture.destroy();
  });

  it("invalid·required·warning·valid 상태를 루트와 input에 반영한다", async () => {
    @Component({
      imports: [HkuiCombobox],
      template: `
        <hkui-combobox label="오류" invalid required [options]="options" />
        <hkui-combobox label="경고" warning [options]="options" />
        <hkui-combobox label="성공" valid [options]="options" />
      `,
    })
    class StateHost {
      readonly options = [{ value: "kim", label: "김하늘" }];
    }
    const fixture = TestBed.createComponent(StateHost);
    await settle(fixture);
    const [err, warn, ok] = [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(".hkui-combobox"),
    ];
    expect(err.hasAttribute("data-invalid")).toBe(true);
    expect(err.hasAttribute("data-required")).toBe(true);
    const errInput = err.querySelector<HTMLInputElement>(".hkui-combobox-input")!;
    expect(errInput.getAttribute("aria-invalid")).toBe("true");
    expect(errInput.getAttribute("aria-required")).toBe("true");
    expect(errInput.required).toBe(true);
    expect(warn.hasAttribute("data-warning")).toBe(true);
    expect(ok.hasAttribute("data-valid")).toBe(true);
    fixture.destroy();
  });
});
