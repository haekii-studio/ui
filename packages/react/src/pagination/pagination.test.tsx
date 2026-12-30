import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-react";
import { Pagination } from "./pagination";

describe("Pagination", () => {
  it("기본 페이지 모드로 범위와 페이지 선택을 그리고 접근성 규칙 위반이 없다", async () => {
    const onPageChange = vi.fn();
    const onPageSizeChange = vi.fn();
    const { container } = await render(
      <main>
        <Pagination
          totalItems={120}
          defaultPage={1}
          defaultPageSize={25}
          pageSizeOptions={[10, 25, 50]}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      </main>,
    );

    const nav = container.querySelector<HTMLElement>(".hkui-pagination")!;
    expect(nav.localName).toBe("nav");
    expect(nav.getAttribute("aria-label")).toBe("페이지 이동");
    expect(nav.querySelector(".hkui-pagination-summary")?.textContent).toBe("1–25 / 전체 120건");
    expect(nav.querySelector(".hkui-pagination-total")?.textContent).toBe("/ 5");

    const prev = nav.querySelector<HTMLButtonElement>('button[aria-label="이전 페이지"]')!;
    const next = nav.querySelector<HTMLButtonElement>('button[aria-label="다음 페이지"]')!;
    expect(prev.disabled).toBe(true);
    expect(next.disabled).toBe(false);

    next.click();
    await Promise.resolve();
    expect(onPageChange).toHaveBeenCalledWith(2);

    const pageSelect = nav.querySelector<HTMLSelectElement>('select[aria-label="페이지 선택"]')!;
    pageSelect.value = "4";
    pageSelect.dispatchEvent(new Event("change", { bubbles: true }));
    await Promise.resolve();
    expect(onPageChange).toHaveBeenCalledWith(4);

    const sizeSelect = nav.querySelector<HTMLSelectElement>(".hkui-pagination-size select")!;
    sizeSelect.value = "50";
    sizeSelect.dispatchEvent(new Event("change", { bubbles: true }));
    await Promise.resolve();
    expect(onPageSizeChange).toHaveBeenCalledWith(50);

    const result = await axe.run(container);
    expect(result.violations.map((violation) => violation.id)).toEqual([]);
  });

  it("커서 모드에서 이전·다음 버튼과 콜백을 처리한다", async () => {
    const onPrevious = vi.fn();
    const onNext = vi.fn();
    const { container } = await render(
      <Pagination
        mode="cursor"
        loadedCount={25}
        totalItems={120}
        hasPrevious={false}
        hasNext={true}
        onPrevious={onPrevious}
        onNext={onNext}
      />,
    );

    const nav = container.querySelector<HTMLElement>(".hkui-pagination")!;
    expect(nav.dataset.mode).toBe("cursor");
    expect(nav.querySelector(".hkui-pagination-summary")?.textContent).toBe(
      "현재 25건 / 전체 120건",
    );
    const buttons = nav.querySelectorAll<HTMLButtonElement>(".hkui-pagination-button");
    expect(buttons).toHaveLength(2);
    expect(buttons[0].disabled).toBe(true);
    expect(buttons[1].disabled).toBe(false);

    buttons[0].click();
    buttons[1].click();
    expect(onPrevious).not.toHaveBeenCalled();
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it("비활성 상태에서는 모든 조작을 잠근다", async () => {
    const { container } = await render(
      <Pagination
        totalItems={120}
        defaultPage={2}
        defaultPageSize={25}
        pageSizeOptions={[25, 50]}
        disabled
      />,
    );

    const controls = container.querySelectorAll<HTMLButtonElement | HTMLSelectElement>(
      "button, select",
    );
    expect(controls.length).toBeGreaterThan(0);
    controls.forEach((control) => {
      expect(control.disabled).toBe(true);
    });
  });
});
