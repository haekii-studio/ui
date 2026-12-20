import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { HkuiPageProgress } from "./page-progress";

@Component({
  imports: [HkuiPageProgress],
  template: `
    <div
      hkuiPageProgress
      [active]="active()"
      [delay]="0"
      [minDuration]="30"
      color="brand"
      label="페이지 이동 중"
    ></div>
  `,
})
class Host {
  readonly active = signal(true);
}

describe("HkuiPageProgress", () => {
  it("원래 div에 페이지 진행 막대 마크업과 단계 속성을 붙인다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const bar = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>(
      "div.hkui-page-progress",
    )!;
    expect(bar.dataset["phase"]).toBe("running");
    expect(bar.dataset["color"]).toBe("brand");
    expect(bar.querySelector(".hkui-page-progress-status")?.textContent?.trim()).toBe(
      "페이지 이동 중",
    );
  });
});
