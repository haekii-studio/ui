import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { HkuiProgressBar } from "../progress-bar/progress-bar";
import { HkuiSkeleton } from "../skeleton/skeleton";
import { HkuiSpinner } from "./spinner";

@Component({
  imports: [HkuiSpinner, HkuiProgressBar, HkuiSkeleton],
  template: `
    <span hkuiSpinner size="l" label="문서 불러오는 중"></span>
    <progress hkuiProgressBar value="40" max="100" label="파일 올리는 중"></progress>
    <progress hkuiProgressBar label="불러오는 중"></progress>
    <section aria-busy="true" aria-label="프로젝트 불러오는 중">
      <div hkuiSkeleton shape="circle" width="3rem"></div>
    </section>
  `,
})
class Host {}

describe("HkuiSpinner · HkuiProgressBar · HkuiSkeleton", () => {
  it("원래 요소를 디자인 시스템 마크업으로 만든다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const spinner = element.querySelector<HTMLElement>("span")!;
    expect(spinner.className).toBe("hkui-spinner");
    expect(spinner.getAttribute("role")).toBe("status");
    expect(spinner.dataset["size"]).toBe("l");
    expect(spinner.getAttribute("aria-label")).toBe("문서 불러오는 중");
    const [known, unknown] = element.querySelectorAll("progress");
    expect(known.className).toBe("hkui-progress-bar");
    expect(known.value).toBe(40);
    expect(unknown.matches(":indeterminate")).toBe(true);
    const skeleton = element.querySelector<HTMLElement>("div")!;
    expect(skeleton.className).toBe("hkui-skeleton");
    expect(skeleton.getAttribute("aria-hidden")).toBe("true");
    expect(skeleton.dataset["shape"]).toBe("circle");
    expect(skeleton.style.width).toBe("3rem");
  });
});
