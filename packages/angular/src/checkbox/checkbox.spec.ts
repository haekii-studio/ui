import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import axe from "axe-core";
import { HkuiRadioGroup } from "../radio-group/radio-group";
import { HkuiSwitch } from "../switch/switch";
import { HkuiCheckbox } from "./checkbox";

@Component({
  imports: [HkuiCheckbox, HkuiSwitch, HkuiRadioGroup],
  template: `<main>
    <label
      ><input type="checkbox" hkuiCheckbox size="s" depth="raised" indeterminate invalid /> 알림
      받기</label
    >
    <label><input type="checkbox" hkuiSwitch size="s" depth="raised" /> 알림</label>
    <hkui-radio-group
      label="공개 범위"
      orientation="horizontal"
      depth="raised"
      [options]="options"
      [(value)]="visibility"
    />
  </main>`,
})
class Host {
  readonly options = [
    { value: "private", label: "나만" },
    { value: "team", label: "팀" },
  ];
  readonly visibility = signal<string | undefined>("team");
}

describe("폼 선택 컨트롤", () => {
  it("체크박스·스위치에 디자인 시스템 클래스와 역할을 달고, 라디오 그룹은 값을 주고받는다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const [checkbox, toggle] = [
      ...element.querySelectorAll<HTMLInputElement>("input[type=checkbox]"),
    ];
    expect(checkbox.className).toBe("hkui-checkbox");
    expect(checkbox.dataset["size"]).toBe("s");
    expect(checkbox.dataset["depth"]).toBe("raised");
    expect(checkbox.indeterminate).toBe(true);
    expect(checkbox.getAttribute("aria-invalid")).toBe("true");
    expect(toggle.className).toBe("hkui-switch");
    expect(toggle.dataset["depth"]).toBe("raised");
    expect(toggle.getAttribute("role")).toBe("switch");

    const group = element.querySelector<HTMLElement>(".hkui-radio-group")!;
    expect(group.dataset["orientation"]).toBe("horizontal");
    expect(group.dataset["depth"]).toBe("raised");
    const radios = [...element.querySelectorAll<HTMLInputElement>("input[type=radio]")];
    expect(radios.map((radio) => radio.checked)).toEqual([false, true]);
    radios[0].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.visibility()).toBe("private");
    expect((await axe.run(element)).violations).toEqual([]);
  });

  it("스위치·라디오 그룹의 invalid·required·warning·valid 속성을 반영한다", async () => {
    @Component({
      imports: [HkuiCheckbox, HkuiSwitch, HkuiRadioGroup],
      template: `<main>
        <label><input type="checkbox" hkuiCheckbox warning /> 경고 동의</label>
        <label><input type="checkbox" hkuiSwitch invalid /> 알림</label>
        <hkui-radio-group label="공개 범위" invalid required [options]="options" />
      </main>`,
    })
    class StateHost {
      readonly options = [
        { value: "private", label: "나만" },
        { value: "team", label: "팀" },
      ];
    }
    const fixture = TestBed.createComponent(StateHost);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector(".hkui-checkbox")!.hasAttribute("data-warning")).toBe(true);
    expect(element.querySelector(".hkui-switch")!.getAttribute("aria-invalid")).toBe("true");
    const group = element.querySelector<HTMLElement>(".hkui-radio-group")!;
    expect(group.getAttribute("aria-invalid")).toBe("true");
    expect(group.getAttribute("aria-required")).toBe("true");
    expect(group.hasAttribute("data-invalid")).toBe(true);
    expect(group.hasAttribute("data-required")).toBe(true);
    expect(group.querySelector<HTMLInputElement>("input[type='radio']")!.required).toBe(true);
  });
});
