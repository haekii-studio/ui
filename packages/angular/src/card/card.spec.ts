import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { HkuiCard } from "./card";

@Component({
  imports: [HkuiCard],
  template: `
    <article hkuiCard variant="plain" size="s" material="frost" depth="raised">
      <h3 slot="header">주간 회의록</h3>
      <p>지난주 결정 사항을 정리했습니다.</p>
    </article>
  `,
})
class Host {}

describe("HkuiCard", () => {
  it("원래 요소를 디자인 시스템 마크업으로 만든다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const card = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>("article")!;
    expect(card.className).toBe("hkui-card");
    expect(card.dataset["variant"]).toBe("plain");
    expect(card.dataset["size"]).toBe("s");
    expect(card.dataset["material"]).toBe("frost");
    expect(card.dataset["depth"]).toBe("raised");
    expect(card.querySelector('[slot="header"]')!.textContent).toBe("주간 회의록");
  });
});
