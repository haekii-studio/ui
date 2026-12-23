import "@haekii-studio/ui/styles.css";
import { configureIcons, resetIcons } from "@haekii-studio/ui/core/icons";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-react";
import { Callout } from "./callout";

describe("Callout", () => {
  it("디자인 시스템 마크업을 그리고 접근성 규칙 위반이 없다", async () => {
    const { container } = await render(
      <main>
        <Callout color="danger" variant="filled" size="l" icon={<svg viewBox="0 0 24 24" />}>
          <strong>저장하지 못했습니다</strong>
          <p>연결을 확인한 뒤 다시 시도해 주세요.</p>
        </Callout>
      </main>,
    );
    const box = container.querySelector<HTMLElement>(".hkui-callout")!;
    expect(box.dataset.color).toBe("danger");
    expect(box.dataset.variant).toBe("filled");
    expect(box.dataset.size).toBe("l");
    const icon = box.querySelector<HTMLElement>('[slot="icon"]')!;
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(getComputedStyle(box).display).toBe("grid");
    const result = await axe.run(container);
    expect(result.violations.map((violation) => violation.id)).toEqual([]);
  });

  it("아이콘을 주지 않으면 색에 맞는 기본 아이콘을 그리고, neutral·hideIcon·null이면 그리지 않는다", async () => {
    const { container } = await render(
      <main>
        <Callout id="brand">기본</Callout>
        <Callout id="info" color="info">
          정보
        </Callout>
        <Callout id="warning" color="warning">
          주의
        </Callout>
        <Callout id="neutral" color="neutral">
          중립
        </Callout>
        <Callout id="hidden" color="success" hideIcon>
          숨김
        </Callout>
        <Callout id="none" color="danger" icon={null}>
          없음
        </Callout>
      </main>,
    );
    const icon = (id: string) => container.querySelector(`#${id} > [slot="icon"]`);
    const brand = icon("brand")!;
    expect(brand.hasAttribute("data-hkui-default-icon")).toBe(true);
    expect(brand.getAttribute("aria-hidden")).toBe("true");
    expect(brand.querySelector("svg")).not.toBeNull();
    expect(icon("info")!.innerHTML).toBe(brand.innerHTML);
    expect(icon("warning")!.innerHTML).not.toBe(brand.innerHTML);
    expect(icon("neutral")).toBeNull();
    expect(icon("hidden")).toBeNull();
    expect(icon("none")).toBeNull();
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("직접 준 아이콘(icon 속성·slot=icon 자식)을 기본 아이콘 대신 쓰고 전역 아이콘 설정을 따른다", async () => {
    const { container } = await render(
      <main>
        <Callout id="prop" color="success" icon={<svg className="mine" />}>
          속성
        </Callout>
        <Callout id="child" color="success">
          <svg slot="icon" className="mine" aria-hidden="true" />
          <p>자식</p>
        </Callout>
        <Callout id="auto" color="success">
          자동
        </Callout>
      </main>,
    );
    for (const id of ["prop", "child"]) {
      const icons = container.querySelectorAll(`#${id} > [slot="icon"]`);
      expect(icons).toHaveLength(1);
      expect(container.querySelector(`#${id} [data-hkui-default-icon]`)).toBeNull();
    }
    configureIcons({ success: '<svg class="custom-success" viewBox="0 0 24 24"></svg>' });
    await vi.waitFor(() =>
      expect(container.querySelector("#auto > [slot=icon] svg.custom-success")).not.toBeNull(),
    );
    resetIcons();
  });

  it("텍스트와 인라인 요소를 섞어 써도 본문 래퍼(.hkui-callout-body) 안에서 2열이 유지된다", async () => {
    const { container } = await render(
      <main>
        <Callout color="brand">
          <strong>연동</strong> — <code>/mcp</code>와 <a href="#setup">설정</a>을 확인하세요.
        </Callout>
      </main>,
    );
    const box = container.querySelector<HTMLElement>(".hkui-callout")!;
    const icon = box.querySelector<HTMLElement>('[slot="icon"]')!.getBoundingClientRect();
    const body = box.querySelector<HTMLElement>(".hkui-callout-body")!;
    expect(body.parentElement).toBe(box);
    expect(body.getBoundingClientRect().left).toBeGreaterThan(icon.right);
    expect(body.querySelector("code")!.getBoundingClientRect().left).toBeGreaterThan(icon.right);
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
