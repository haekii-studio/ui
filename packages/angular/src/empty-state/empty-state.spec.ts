import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import axe from "axe-core";
import { HkuiButton } from "../button/button";
import { HkuiEmptyState } from "./empty-state";

const ART =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="427"><rect width="640" height="427" fill="#888"/></svg>',
  );

@Component({
  imports: [HkuiButton, HkuiEmptyState],
  template: `
    <main>
      <div hkuiEmptyState [size]="size()">
        <div slot="illustration" data-art="3d"><img [src]="art" alt="" /></div>
        <h2>아직 프로젝트가 없습니다</h2>
        <p>첫 프로젝트를 만들어 팀과 일정을 정리해 보세요.</p>
        <div slot="actions">
          <button hkuiButton color="brand">새 프로젝트</button>
        </div>
      </div>
      <div hkuiEmptyState [scene]="scene()" [color]="color()">
        <h2>알림이 없습니다</h2>
        <p>새 소식이 오면 여기에 모입니다.</p>
      </div>
      <div hkuiEmptyState>
        <div slot="illustration" data-art="pixel"><img [src]="art" alt="" /></div>
        <h2>픽셀 안내</h2>
        <p>픽셀 장면도 그대로 넣습니다.</p>
      </div>
    </main>
  `,
})
class Host {
  readonly art = ART;
  readonly size = signal<"s" | "m" | "l" | undefined>("s");
  readonly scene = signal<"empty" | "offline" | undefined>(undefined);
  readonly color = signal<"brand" | "danger" | undefined>(undefined);
}

describe("HkuiEmptyState", () => {
  it("원래 div를 디자인 시스템 마크업으로 만들고 접근성 규칙 위반이 없다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const [first, second] = element.querySelectorAll<HTMLElement>(".hkui-empty-state");
    expect(first.className).toBe("hkui-empty-state");
    expect(first.dataset["size"]).toBe("s");
    expect(
      [...first.children].map((child) => child.getAttribute("slot") ?? child.localName),
    ).toEqual(["illustration", "h2", "p", "actions"]);
    expect(second.hasAttribute("data-size")).toBe(false);
    expect(element.querySelector('[data-art="pixel"] img')).not.toBeNull();
    expect((await axe.run(element)).violations).toEqual([]);
  });

  it("크기와 scene·color를 바꾸면 속성과 라인 필드 SVG를 함께 갱신한다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const [first, second] = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
      ".hkui-empty-state",
    );
    fixture.componentInstance.size.set("l");
    fixture.componentInstance.scene.set("offline");
    fixture.componentInstance.color.set("danger");
    await fixture.whenStable();
    expect(first.dataset["size"]).toBe("l");
    expect(second.dataset["color"]).toBe("danger");
    expect(
      second.querySelector('[data-art="line-field"] svg.hkui-empty-state-canvas'),
    ).not.toBeNull();

    fixture.componentInstance.size.set(undefined);
    fixture.componentInstance.scene.set(undefined);
    fixture.componentInstance.color.set(undefined);
    await fixture.whenStable();
    expect(first.hasAttribute("data-size")).toBe(false);
    expect(second.hasAttribute("data-color")).toBe(false);
    expect(second.querySelector('[data-art="line-field"]')).toBeNull();
    expect((await axe.run(fixture.nativeElement as HTMLElement)).violations).toEqual([]);
  });
});
