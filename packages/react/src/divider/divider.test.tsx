import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-react";
import { Divider } from "./divider";

describe("Divider", () => {
  it("글자 없는 가로선은 hr로 그리고, 꾸밈 선은 읽지 않게 둔다", async () => {
    const { container } = await render(
      <div style={{ width: 200 }}>
        <Divider />
        <Divider decorative />
      </div>,
    );
    const [line, decorative] = container.querySelectorAll<HTMLElement>(".hkui-divider");
    expect(line.localName).toBe("hr");
    expect(line.hasAttribute("aria-hidden")).toBe(false);
    // @starting-style의 scale 진입 전환이 끝난 최종 폭을 검증한다.
    await vi.waitFor(() => expect(line.getBoundingClientRect().width).toBe(200));
    expect(decorative.getAttribute("aria-hidden")).toBe("true");
  });

  it("세로선과 글자를 넣은 가로선은 separator로 그리고 접근성 규칙 위반이 없다", async () => {
    const { container } = await render(
      <main>
        <div style={{ display: "flex", height: 40 }}>
          <span>보기</span>
          <Divider orientation="vertical" />
          <span>정렬</span>
        </div>
        <Divider>
          <span>또는</span>
        </Divider>
      </main>,
    );
    const [vertical, labeled] = container.querySelectorAll<HTMLElement>(".hkui-divider");
    expect(vertical.getAttribute("role")).toBe("separator");
    expect(vertical.getAttribute("aria-orientation")).toBe("vertical");
    expect(vertical.dataset.orientation).toBe("vertical");
    expect(vertical.getBoundingClientRect().height).toBe(40);
    expect(labeled.localName).toBe("div");
    expect(labeled.getAttribute("role")).toBe("separator");
    expect(labeled.textContent).toBe("또는");
    expect(getComputedStyle(labeled).display).toBe("flex");
    const result = await axe.run(container);
    expect(result.violations.map((violation) => violation.id)).toEqual([]);
  });

  it("선 모양을 data-variant로 넘기고, 글자를 넣은 선은 가운데 맞춤 줄에서도 칸 폭을 채운다", async () => {
    const { container } = await render(
      <div style={{ width: 300 }}>
        <Divider variant="dashed" />
        <Divider variant="dotted" />
        <div style={{ display: "flex", justifyContent: "center" }}>
          <Divider variant="wavy">
            <span>또는</span>
          </Divider>
        </div>
        <div style={{ display: "flex", height: 40 }}>
          <Divider orientation="vertical" variant="dashed" />
        </div>
        <Divider />
      </div>,
    );
    const [dashed, dotted, wavy, vertical, solid] =
      container.querySelectorAll<HTMLElement>(".hkui-divider");
    expect(dashed.localName).toBe("hr");
    expect(dashed.dataset.variant).toBe("dashed");
    expect(getComputedStyle(dashed).maskImage).toContain("repeating-linear-gradient");
    expect(dotted.dataset.variant).toBe("dotted");
    expect(getComputedStyle(dotted).maskImage).toContain("radial-gradient");
    expect(wavy.localName).toBe("div");
    expect(wavy.dataset.variant).toBe("wavy");
    expect(wavy.getBoundingClientRect().width).toBe(300);
    expect(parseFloat(getComputedStyle(wavy, "::before").width)).toBeGreaterThan(0);
    expect(getComputedStyle(wavy, "::before").maskImage).toContain("data:image/svg+xml");
    expect(vertical.dataset.variant).toBe("dashed");
    expect(vertical.dataset.orientation).toBe("vertical");
    expect(getComputedStyle(vertical).maskImage).toContain("repeating-linear-gradient");
    expect(solid.hasAttribute("data-variant")).toBe(false);
  });
});
