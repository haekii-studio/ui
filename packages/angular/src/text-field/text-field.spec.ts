import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import axe from "axe-core";
import { HkuiTextField, HkuiTextFieldControl } from "./text-field";

@Component({
  imports: [HkuiTextField],
  template: `<main>
    <label for="title">제목</label>
    <input
      hkuiTextField
      id="title"
      size="s"
      variant="filled"
      depth="raised"
      invalid
      value="주간 회의"
    />
  </main>`,
})
class Host {}

@Component({
  imports: [HkuiTextField, HkuiTextFieldControl],
  template: `<main>
    <div hkuiTextFieldControl size="l" variant="filled" depth="raised">
      <span slot="start" aria-hidden="true">#</span>
      <input hkuiTextField aria-label="태그" value="회의" />
      <span slot="end"><button type="button" aria-label="지우기">×</button></span>
    </div>
  </main>`,
})
class ControlHost {}

describe("HkuiTextField", () => {
  it("원래 input에 디자인 시스템 클래스와 data 속성을 단다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const input = element.querySelector("input")!;
    expect(input.className).toBe("hkui-text-field");
    expect(input.dataset["size"]).toBe("s");
    expect(input.dataset["variant"]).toBe("filled");
    expect(input.dataset["depth"]).toBe("raised");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.value).toBe("주간 회의");
    expect((await axe.run(element)).violations).toEqual([]);
  });

  it("감싼 칸 디렉티브가 앞뒤 요소를 담는 칸 클래스와 크기·스타일을 단다", async () => {
    const fixture = TestBed.createComponent(ControlHost);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const control = element.querySelector<HTMLElement>("div")!;
    expect(control.className).toBe("hkui-text-field-control");
    expect(control.dataset["size"]).toBe("l");
    expect(control.dataset["variant"]).toBe("filled");
    expect(control.dataset["depth"]).toBe("raised");
    const input = control.querySelector("input")!;
    expect(input.className).toBe("hkui-text-field");
    expect(input.hasAttribute("data-size")).toBe(false);
    expect(input.hasAttribute("data-depth")).toBe(false);
    expect(control.querySelector('[slot="start"]')!.nextElementSibling).toBe(input);
    expect((await axe.run(element)).violations).toEqual([]);
  });
});
