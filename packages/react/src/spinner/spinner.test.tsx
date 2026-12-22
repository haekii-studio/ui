import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { ProgressBar } from "../progress-bar/progress-bar";
import { Skeleton } from "../skeleton/skeleton";
import { Spinner } from "./spinner";

describe("Spinner · ProgressBar · Skeleton", () => {
  it("디자인 시스템 마크업을 그리고 접근성 규칙 위반이 없다", async () => {
    const { container } = await render(
      <main>
        <Spinner size="l" label="문서 불러오는 중" />
        <ProgressBar value={40} label="파일 올리는 중" />
        <ProgressBar label="불러오는 중" />
        <section aria-busy="true" aria-label="프로젝트 불러오는 중">
          <Skeleton shape="circle" width="3rem" />
        </section>
      </main>,
    );
    const spinner = container.querySelector<HTMLElement>(".hkui-spinner")!;
    expect(spinner.getAttribute("role")).toBe("status");
    expect(spinner.dataset.size).toBe("l");
    const [known, unknown] = container.querySelectorAll("progress");
    expect(known.className).toBe("hkui-progress-bar");
    expect(known.value).toBe(40);
    expect(unknown.matches(":indeterminate")).toBe(true);
    const skeleton = container.querySelector<HTMLElement>(".hkui-skeleton")!;
    expect(skeleton.getAttribute("aria-hidden")).toBe("true");
    expect(skeleton.dataset.shape).toBe("circle");
    expect(skeleton.style.width).toBe("3rem");
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
