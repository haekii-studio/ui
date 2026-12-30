import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-react";
import { LoadMore } from "./load-more";

describe("LoadMore", () => {
  it("건수·진행 막대·더 보기 버튼을 그리고 접근성 규칙 위반이 없다", async () => {
    const onLoadMore = vi.fn();
    const { container } = await render(
      <main>
        <LoadMore loadedCount={20} totalCount={48} batchSize={20} onLoadMore={onLoadMore} />
      </main>,
    );

    const root = container.querySelector<HTMLElement>(".hkui-load-more")!;
    expect(root.querySelector(".hkui-load-more-meta")?.textContent).toBe("48건 중 20건 표시");
    const fill = root.querySelector<HTMLElement>(".hkui-load-more-fill")!;
    expect(fill.style.inlineSize).toBe("42%");

    const button = root.querySelector<HTMLButtonElement>(".hkui-load-more-button")!;
    expect(button.textContent).toBe("20건 더 보기");
    button.click();
    expect(onLoadMore).toHaveBeenCalledTimes(1);

    const result = await axe.run(container);
    expect(result.violations.map((violation) => violation.id)).toEqual([]);
  });

  it("불러오는 중에는 스피너를 보이고 버튼을 잠근다", async () => {
    const onLoadMore = vi.fn();
    const { container } = await render(
      <LoadMore loadedCount={20} totalCount={48} loading onLoadMore={onLoadMore} />,
    );

    const root = container.querySelector<HTMLElement>(".hkui-load-more")!;
    expect(root.hasAttribute("data-loading")).toBe(true);
    const button = root.querySelector<HTMLButtonElement>(".hkui-load-more-button")!;
    expect(button.disabled).toBe(true);
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.querySelector(".hkui-load-more-spinner")).not.toBeNull();
    button.click();
    expect(onLoadMore).not.toHaveBeenCalled();
  });

  it("더 불러올 항목이 없으면 끝 안내를 status 역할로 보여 준다", async () => {
    const { container } = await render(
      <main>
        <LoadMore loadedCount={48} totalCount={48} hasMore={false} align="stretch" />
      </main>,
    );

    const root = container.querySelector<HTMLElement>(".hkui-load-more")!;
    expect(root.hasAttribute("data-exhausted")).toBe(true);
    expect(root.dataset.align).toBe("stretch");
    expect(root.querySelector(".hkui-load-more-button")).toBeNull();
    const end = root.querySelector<HTMLElement>(".hkui-load-more-end")!;
    expect(end.getAttribute("role")).toBe("status");
    expect(end.textContent).toBe("모든 항목을 불러왔습니다");

    const result = await axe.run(container);
    expect(result.violations.map((violation) => violation.id)).toEqual([]);
  });

  it("l 크기 버튼 높이가 2.5rem(40px)이다", async () => {
    const { container } = await render(<LoadMore loadedCount={20} totalCount={48} size="l" />);
    const button = container.querySelector<HTMLButtonElement>(".hkui-load-more-button")!;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(button.getBoundingClientRect().height).toBeCloseTo(2.5 * rem, 1);
  });
});
