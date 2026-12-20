import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { PageProgress } from "./page-progress";

describe("PageProgress", () => {
  it("활성화 시 running 단계로 전환하고 접근성 규칙 위반이 없다", async () => {
    const { container, rerender } = await render(
      <main>
        <PageProgress active delay={0} minDuration={30} color="brand" label="페이지 이동 중" />
      </main>,
    );
    await new Promise((r) => setTimeout(r, 20));
    const bar = container.querySelector<HTMLElement>(".hkui-page-progress")!;
    expect(bar.dataset.phase).toBe("running");
    expect(bar.dataset.color).toBe("brand");
    expect(bar.querySelector(".hkui-page-progress-status")?.textContent).toBe("페이지 이동 중");
    expect((await axe.run(container)).violations).toEqual([]);

    await rerender(
      <main>
        <PageProgress
          active={false}
          delay={0}
          minDuration={30}
          color="brand"
          label="페이지 이동 중"
        />
      </main>,
    );
    await new Promise((r) => setTimeout(r, 360));
    expect(bar.dataset.phase).toBe("idle");
  });
});
