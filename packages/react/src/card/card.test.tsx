import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { Card } from "./card";

describe("Card", () => {
  it("재질과 입체감을 data 속성으로 단다", async () => {
    const { container } = await render(
      <Card material="frost" depth="raised">
        내용
      </Card>,
    );
    const card = container.querySelector<HTMLElement>(".hkui-card")!;
    expect(card.dataset.material).toBe("frost");
    expect(card.dataset.depth).toBe("raised");
  });

  it("디자인 시스템 마크업을 그리고 접근성 규칙 위반이 없다", async () => {
    const { container } = await render(
      <main>
        <Card
          variant="filled-outlined"
          size="s"
          media={<div style={{ height: 80 }} />}
          header={
            <a className="hkui-card-link" href="#meeting">
              주간 회의록
            </a>
          }
          footer="3일 전 수정"
        >
          <p>지난주 결정 사항을 정리했습니다.</p>
        </Card>
      </main>,
    );
    const card = container.querySelector<HTMLElement>(".hkui-card")!;
    expect(card.dataset.variant).toBe("filled-outlined");
    expect(card.dataset.size).toBe("s");
    expect(card.querySelector('[slot="media"]')).not.toBeNull();
    expect(card.querySelector('[slot="header"] .hkui-card-link')!.textContent).toBe("주간 회의록");
    expect(card.querySelector('[slot="footer"]')!.textContent).toBe("3일 전 수정");
    const result = await axe.run(container);
    expect(result.violations.map((violation) => violation.id)).toEqual([]);
  });
});
