import { Component, ViewEncapsulation } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { HkuiButton } from "../button/button";
import { HkuiPopover } from "./popover";

@Component({
  imports: [HkuiButton, HkuiPopover],
  encapsulation: ViewEncapsulation.None,
  styles: `
    @import "@haekii-studio/ui-angular/styles.css";
  `,
  template: `
    <button hkuiButton popovertarget="options">보기</button>
    <div hkuiPopover id="options" label="보기 옵션" placement="top" material="frost" depth="raised">
      내용
    </div>
  `,
})
class Host {}

describe("HkuiPopover", () => {
  it("여는 버튼이 popover 면을 연다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    const panel = element.querySelector<HTMLElement>(".hkui-popover")!;
    expect(panel.getAttribute("popover")).toBe("auto");
    expect(panel.getAttribute("aria-label")).toBe("보기 옵션");
    expect(panel.dataset["placement"]).toBe("top");
    expect(panel.dataset["material"]).toBe("frost");
    expect(panel.dataset["depth"]).toBe("raised");
    element.querySelector("button")!.click();
    expect(panel.matches(":popover-open")).toBe(true);
    expect(getComputedStyle(panel, "::backdrop").backdropFilter).toBe("none");
    element.remove();
  });
});
