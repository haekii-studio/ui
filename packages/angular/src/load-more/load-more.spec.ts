import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import axe from "axe-core";
import { HkuiLoadMore } from "./load-more";

@Component({
  imports: [HkuiLoadMore],
  template: `
    <main>
      <div
        hkuiLoadMore
        [loadedCount]="20"
        [totalCount]="48"
        [batchSize]="20"
        (loadMore)="clicks.set(clicks() + 1)"
      ></div>
      <div hkuiLoadMore [loadedCount]="20" [totalCount]="48" loading></div>
      <div hkuiLoadMore [loadedCount]="48" [totalCount]="48" [hasMore]="false"></div>
    </main>
  `,
})
class Host {
  readonly clicks = signal(0);
}

describe("HkuiLoadMore", () => {
  it("기본·로딩·완료 상태를 정확히 그리고 이벤트를 보낸다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const [active, loading, done] = (
      fixture.nativeElement as HTMLElement
    ).querySelectorAll<HTMLElement>("div.hkui-load-more");

    expect(active.querySelector(".hkui-load-more-meta")?.textContent?.trim()).toBe(
      "48건 중 20건 표시",
    );
    const button = active.querySelector<HTMLButtonElement>(".hkui-load-more-button")!;
    expect(button.textContent?.trim()).toBe("20건 더 보기");
    button.click();
    expect(fixture.componentInstance.clicks()).toBe(1);

    expect(loading.hasAttribute("data-loading")).toBe(true);
    const loadingBtn = loading.querySelector<HTMLButtonElement>(".hkui-load-more-button")!;
    expect(loadingBtn.disabled).toBe(true);
    expect(loadingBtn.getAttribute("aria-busy")).toBe("true");
    expect(loading.querySelector(".hkui-load-more-spinner")).not.toBeNull();

    expect(done.hasAttribute("data-exhausted")).toBe(true);
    expect(done.querySelector(".hkui-load-more-button")).toBeNull();
    expect(done.querySelector(".hkui-load-more-end")?.getAttribute("role")).toBe("status");
  });

  it("접근성 규칙을 어기지 않는다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const result = await axe.run(fixture.nativeElement as HTMLElement);
    expect(result.violations).toEqual([]);
  });
});
