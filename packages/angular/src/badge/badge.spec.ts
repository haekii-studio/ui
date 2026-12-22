import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import axe from "axe-core";
import { HkuiBadge } from "./badge";

@Component({
  imports: [HkuiBadge],
  template: `
    <main>
      <p>
        상태
        <span hkuiBadge color="success" variant="accent" size="xs" shape="rounded">
          <svg slot="start" aria-hidden="true"></svg>
          진행 중
        </span>
        <span hkuiBadge>3</span>
      </p>
    </main>
  `,
})
class Host {}

const render = async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
};

describe("HkuiBadge", () => {
  it("원래 span을 디자인 시스템 마크업으로 만든다", async () => {
    const [badge, plain] = (await render()).querySelectorAll<HTMLElement>("span[hkuiBadge]");
    expect(badge.className).toBe("hkui-badge");
    expect(badge.dataset["color"]).toBe("success");
    expect(badge.dataset["variant"]).toBe("accent");
    expect(badge.dataset["size"]).toBe("xs");
    expect(badge.dataset["shape"]).toBe("rounded");
    expect(badge.querySelector('[slot="start"]')).not.toBeNull();
    expect(plain.hasAttribute("data-color")).toBe(false);
  });

  it("접근성 규칙을 어기지 않는다", async () => {
    const result = await axe.run(await render());
    expect(result.violations).toEqual([]);
  });
});
