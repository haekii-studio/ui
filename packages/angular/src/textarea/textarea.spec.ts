import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import axe from "axe-core";
import { HkuiTextarea } from "./textarea";

@Component({
  imports: [HkuiTextarea],
  template: `<main>
    <label for="summary">설명</label>
    <textarea
      hkuiTextarea
      id="summary"
      size="s"
      variant="filled"
      resize="auto"
      depth="raised"
      invalid
    >
이번 분기 목표</textarea>
  </main>`,
})
class Host {}

describe("HkuiTextarea", () => {
  it("원래 textarea에 디자인 시스템 클래스와 data 속성을 단다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const textarea = element.querySelector("textarea")!;
    expect(textarea.className).toBe("hkui-textarea");
    expect(textarea.dataset["size"]).toBe("s");
    expect(textarea.dataset["variant"]).toBe("filled");
    expect(textarea.dataset["resize"]).toBe("auto");
    expect(textarea.dataset["depth"]).toBe("raised");
    expect(textarea.getAttribute("aria-invalid")).toBe("true");
    expect(textarea.value).toBe("이번 분기 목표");
    expect((await axe.run(element)).violations).toEqual([]);
  });
});
