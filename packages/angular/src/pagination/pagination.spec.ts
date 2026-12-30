import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import axe from "axe-core";
import { HkuiPagination } from "./pagination";

@Component({
  imports: [HkuiPagination],
  template: `
    <main>
      <nav
        hkuiPagination
        [(page)]="page"
        [totalItems]="120"
        [(pageSize)]="pageSize"
        [pageSizeOptions]="[10, 25, 50]"
      ></nav>
      <nav
        hkuiPagination
        mode="cursor"
        label="커서 페이지 이동"
        [loadedCount]="25"
        [totalItems]="120"
        [hasPrevious]="false"
        [hasNext]="true"
        (next)="cursorNextCount.set(cursorNextCount() + 1)"
      ></nav>
    </main>
  `,
})
class Host {
  readonly page = signal(1);
  readonly pageSize = signal<number | undefined>(25);
  readonly cursorNextCount = signal(0);
}

describe("HkuiPagination", () => {
  it("페이지 모드와 커서 모드를 그리고 상태를 갱신한다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const [pageNav, cursorNav] = root.querySelectorAll<HTMLElement>("nav.hkui-pagination");

    expect(pageNav.getAttribute("aria-label")).toBe("페이지 이동");
    expect(pageNav.querySelector(".hkui-pagination-summary")?.textContent?.trim()).toBe(
      "1–25 / 전체 120건",
    );
    const nextBtn = pageNav.querySelector<HTMLButtonElement>('button[aria-label="다음 페이지"]')!;
    nextBtn.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.page()).toBe(2);

    const sizeSelect = pageNav.querySelector<HTMLSelectElement>(".hkui-pagination-size select")!;
    sizeSelect.value = "50";
    sizeSelect.dispatchEvent(new Event("change"));
    await fixture.whenStable();
    expect(fixture.componentInstance.pageSize()).toBe(50);
    expect(fixture.componentInstance.page()).toBe(1);

    expect(cursorNav.dataset["mode"]).toBe("cursor");
    const cursorButtons = cursorNav.querySelectorAll<HTMLButtonElement>(".hkui-pagination-button");
    expect(cursorButtons[0].disabled).toBe(true);
    cursorButtons[1].click();
    expect(fixture.componentInstance.cursorNextCount()).toBe(1);
  });

  it("접근성 규칙을 어기지 않는다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const result = await axe.run(fixture.nativeElement as HTMLElement);
    expect(result.violations).toEqual([]);
  });
});
