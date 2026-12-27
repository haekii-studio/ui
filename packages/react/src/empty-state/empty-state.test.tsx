import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { Button } from "../button/button";
import { EmptyState } from "./empty-state";

const ART =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="427"><rect width="640" height="427" fill="#888"/></svg>',
  );

const violations = async (container: HTMLElement) =>
  (await axe.run(container)).violations.map((violation) => violation.id);

describe("EmptyState", () => {
  it("디자인 시스템 마크업을 그리고 접근성 규칙 위반이 없다", async () => {
    const { container } = await render(
      <main>
        <EmptyState
          size="l"
          art="3d"
          illustration={<img src={ART} alt="" />}
          title="아직 프로젝트가 없습니다"
          description="첫 프로젝트를 만들어 팀과 일정을 정리해 보세요."
          actions={
            <>
              <Button color="brand">새 프로젝트</Button>
              <Button variant="outlined">가져오기</Button>
            </>
          }
        />
      </main>,
    );
    const box = container.querySelector<HTMLElement>(".hkui-empty-state")!;
    expect(box.dataset.size).toBe("l");
    expect([...box.children].map((child) => child.getAttribute("slot") ?? child.className)).toEqual(
      ["illustration", "hkui-empty-state-title", "hkui-empty-state-description", "actions"],
    );
    const slot = box.querySelector<HTMLElement>('[slot="illustration"]')!;
    expect(slot.dataset.art).toBe("3d");
    expect(getComputedStyle(box).flexDirection).toBe("column");
    expect(getComputedStyle(box.querySelector(".hkui-empty-state-title")!).fontWeight).toBe("600");
    const image = slot.querySelector("img")!;
    await image.decode();
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(image.getBoundingClientRect().width).toBeCloseTo(16 * rem, 0);
    expect(box.querySelectorAll('[slot="actions"] button')).toHaveLength(2);
    expect(await violations(container)).toEqual([]);
  });

  it("그림 없이 children으로 제목 단계를 직접 두어도 된다", async () => {
    const { container } = await render(
      <main>
        <EmptyState size="s">
          <h2>알림이 없습니다</h2>
          <p>새 소식이 오면 여기에 모입니다.</p>
        </EmptyState>
      </main>,
    );
    const box = container.querySelector<HTMLElement>(".hkui-empty-state")!;
    expect(box.querySelector('[slot="illustration"]')).toBeNull();
    expect(box.querySelector('[slot="actions"]')).toBeNull();
    expect(box.children).toHaveLength(2);
    expect(getComputedStyle(box.querySelector("h2")!).fontWeight).toBe("600");
    expect(await violations(container)).toEqual([]);
  });

  it("픽셀아트 그림과 인라인 SVG는 픽셀 결을 지키고 일러스트 폭을 유지한다", async () => {
    const { container } = await render(
      <main>
        <EmptyState
          art="pixel"
          illustration={<img src={ART} alt="" />}
          title="페이지를 찾을 수 없습니다"
        />
        <EmptyState
          art="pixel"
          illustration={
            <svg viewBox="0 0 72 48" shapeRendering="crispEdges" aria-hidden="true">
              <rect width="72" height="48" fill="#7B6DF0" />
            </svg>
          }
          title="픽셀 장면"
        />
      </main>,
    );
    expect(getComputedStyle(container.querySelector("img")!).imageRendering).toBe("pixelated");
    const svg = container.querySelector<SVGElement>('[data-art="pixel"] > svg')!;
    expect(getComputedStyle(svg).imageRendering).toBe("pixelated");
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(svg.getBoundingClientRect().width).toBeCloseTo(12.5 * rem, 0);
    expect(await violations(container)).toEqual([]);
  });

  it("scene을 주면 라인 필드 SVG가 배경으로 깔리고 color를 data-color로 옮긴다", async () => {
    const { container } = await render(
      <main>
        <EmptyState
          scene="all-done"
          color="success"
          title="모든 알림을 확인했습니다"
          description="대기 중인 항목이 없습니다."
        />
      </main>,
    );
    const box = container.querySelector<HTMLElement>(".hkui-empty-state")!;
    expect(box.dataset.color).toBe("success");
    const slot = box.querySelector<HTMLElement>('[slot="illustration"][data-art="line-field"]')!;
    expect(slot).not.toBeNull();
    expect(getComputedStyle(slot).position).toBe("absolute");
    expect(slot.querySelector("svg.hkui-empty-state-canvas")).not.toBeNull();
    expect(await violations(container)).toEqual([]);
  });
});
