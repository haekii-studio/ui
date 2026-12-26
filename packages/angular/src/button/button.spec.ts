import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import axe from "axe-core";
import { HkuiButton } from "./button";

@Component({
  imports: [HkuiButton],
  template: `
    <button hkuiButton color="danger" variant="filled" size="s" material="frost" depth="raised">
      삭제
    </button>
    <button hkuiButton withCaret loading aria-label="검색">
      <svg aria-hidden="true"></svg>
    </button>
    <button hkuiButton disabled>저장</button>
    <a hkuiButton href="/docs" disabled>문서</a>
  `,
})
class Host {}

const render = async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
};

describe("HkuiButton", () => {
  it("디자인 시스템 클래스와 data 속성을 단다", async () => {
    const button = (await render()).querySelector("button")!;
    expect(button.className).toBe("hkui-button");
    expect(button.dataset["color"]).toBe("danger");
    expect(button.dataset["variant"]).toBe("filled");
    expect(button.dataset["size"]).toBe("s");
    expect(button.dataset["material"]).toBe("frost");
    expect(button.dataset["depth"]).toBe("raised");
    expect(button.hasAttribute("data-icon-only")).toBe(false);
    expect(button.type).toBe("button");
  });

  it("켜고 끄는 속성은 값 없는 data 속성으로 단다", async () => {
    const button = (await render()).querySelectorAll("button")[1];
    expect(button.dataset["withCaret"]).toBe("");
    expect(button.dataset["loading"]).toBe("");
    expect(button.getAttribute("aria-busy")).toBe("true");
    // 아이콘만 들어 있어 스스로 아이콘 전용이 된다.
    expect(button.dataset["iconOnly"]).toBe("");
  });

  it("button 비활성은 disabled, 링크 비활성은 aria-disabled로 알리고 이동을 막는다", async () => {
    const host = await render();
    expect(host.querySelectorAll("button")[2].disabled).toBe(true);
    const link = host.querySelector("a")!;
    expect(link.getAttribute("aria-disabled")).toBe("true");
    const click = new MouseEvent("click", { cancelable: true });
    link.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
  });

  it("접근성 규칙을 어기지 않는다", async () => {
    const result = await axe.run(await render());
    expect(result.violations).toEqual([]);
  });
});
