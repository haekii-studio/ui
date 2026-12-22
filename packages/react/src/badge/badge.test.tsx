import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { Badge } from "./badge";

describe("Badge", () => {
  it("디자인 시스템 마크업을 그리고 접근성 규칙 위반이 없다", async () => {
    const { container } = await render(
      <main>
        <p>
          상태{" "}
          <Badge
            color="warning"
            variant="filled-outlined"
            size="l"
            shape="rounded"
            start={<svg viewBox="0 0 24 24" />}
            end={<svg viewBox="0 0 24 24" />}
          >
            검토 중
          </Badge>
        </p>
      </main>,
    );
    const badge = container.querySelector<HTMLElement>(".hkui-badge")!;
    expect(badge.localName).toBe("span");
    expect(badge.dataset.color).toBe("warning");
    expect(badge.dataset.variant).toBe("filled-outlined");
    expect(badge.dataset.size).toBe("l");
    expect(badge.dataset.shape).toBe("rounded");
    const start = badge.querySelector<HTMLElement>('[slot="start"]')!;
    const end = badge.querySelector<HTMLElement>('[slot="end"]')!;
    expect(start.getAttribute("aria-hidden")).toBe("true");
    expect(start.getBoundingClientRect().right).toBeLessThan(end.getBoundingClientRect().left);
    expect(getComputedStyle(badge).display).toBe("inline-flex");
    const result = await axe.run(container);
    expect(result.violations.map((violation) => violation.id)).toEqual([]);
  });

  it("아이콘을 주지 않으면 글자만 둔다", async () => {
    const { container } = await render(<Badge>3</Badge>);
    const badge = container.querySelector<HTMLElement>(".hkui-badge")!;
    expect(badge.children).toHaveLength(0);
    expect(badge.textContent).toBe("3");
  });
});
