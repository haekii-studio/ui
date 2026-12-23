import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { configureIcons, resetIcons } from "@haekii-studio/ui/core/icons";
import type { Contract } from "@haekii-studio/ui/contract";
import { HkuiCallout } from "./callout";

@Component({
  imports: [HkuiCallout],
  template: `
    <div hkuiCallout color="success" variant="plain" size="xs">
      <strong>보고서를 보냈습니다</strong>
    </div>
    <div hkuiCallout id="inline" color="brand">
      <strong>연동</strong> — <code>/mcp</code>와 <a href="#setup">설정</a>을 확인하세요.
    </div>
  `,
})
class Host {}

@Component({
  imports: [HkuiCallout],
  template: `
    <div hkuiCallout id="auto" [color]="color()" [hideIcon]="hidden()">
      <strong>자동</strong>
    </div>
    <div hkuiCallout id="custom" color="danger">
      <svg slot="icon" class="mine" aria-hidden="true"></svg>
      <strong>직접</strong>
    </div>
    <div hkuiCallout id="later" color="warning">
      @if (custom()) {
        <svg slot="icon" class="later" aria-hidden="true"></svg>
      }
      <strong>나중</strong>
    </div>
  `,
})
class IconHost {
  readonly color = signal<Contract["callout"]["color"] | undefined>(undefined);
  readonly hidden = signal(false);
  readonly custom = signal(false);
}

const settle = async (fixture: { detectChanges(): void; whenStable(): Promise<unknown> }) => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  fixture.detectChanges();
  await fixture.whenStable();
};

describe("HkuiCallout", () => {
  it("원래 div를 디자인 시스템 마크업으로 만든다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const box = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>("div")!;
    expect(box.className).toBe("hkui-callout");
    expect(box.dataset["color"]).toBe("success");
    expect(box.dataset["variant"]).toBe("plain");
    expect(box.dataset["size"]).toBe("xs");
    expect(box.querySelector(".hkui-callout-body strong")!.textContent).toBe("보고서를 보냈습니다");
    const inline = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>("#inline")!;
    const body = inline.querySelector<HTMLElement>(":scope > .hkui-callout-body")!;
    expect(body).not.toBeNull();
    expect(body.querySelector("code")!.textContent).toBe("/mcp");
    expect(body.textContent).toContain("확인하세요.");
  });

  it("색에 맞는 기본 아이콘을 맨 앞에 넣고, neutral·hideIcon이면 뺀다", async () => {
    const fixture = TestBed.createComponent(IconHost);
    await settle(fixture);
    const element = fixture.nativeElement as HTMLElement;
    const auto = element.querySelector<HTMLElement>("#auto")!;
    const icon = () => auto.querySelector(":scope > [data-hkui-default-icon]");
    expect(auto.firstElementChild).toBe(icon());
    expect(icon()!.getAttribute("slot")).toBe("icon");
    expect(icon()!.getAttribute("aria-hidden")).toBe("true");
    expect(icon()!.querySelector("svg")).not.toBeNull();
    const info = icon()!.innerHTML;

    fixture.componentInstance.color.set("info");
    await settle(fixture);
    expect(auto.dataset["color"]).toBe("info");
    expect(icon()!.innerHTML).toBe(info);

    fixture.componentInstance.color.set("success");
    await settle(fixture);
    expect(auto.querySelectorAll("[data-hkui-default-icon]")).toHaveLength(1);
    expect(icon()!.innerHTML).not.toBe(info);

    fixture.componentInstance.color.set("neutral");
    await settle(fixture);
    expect(icon()).toBeNull();

    fixture.componentInstance.color.set("brand");
    fixture.componentInstance.hidden.set(true);
    await settle(fixture);
    expect(icon()).toBeNull();
    expect(auto.querySelector("strong")!.textContent).toBe("자동");
    fixture.destroy();
  });

  it("직접 넣은 slot=icon이 있으면 기본 아이콘을 넣지 않고, 나중에 들어와도 기본 아이콘을 뺀다", async () => {
    const fixture = TestBed.createComponent(IconHost);
    await settle(fixture);
    const element = fixture.nativeElement as HTMLElement;
    const custom = element.querySelector<HTMLElement>("#custom")!;
    expect(custom.querySelector("[data-hkui-default-icon]")).toBeNull();
    expect(custom.querySelectorAll('[slot="icon"]')).toHaveLength(1);

    const later = element.querySelector<HTMLElement>("#later")!;
    expect(later.querySelector("[data-hkui-default-icon]")).not.toBeNull();
    fixture.componentInstance.custom.set(true);
    await settle(fixture);
    await vi.waitFor(() => expect(later.querySelector("[data-hkui-default-icon]")).toBeNull());
    expect(later.querySelectorAll('[slot="icon"]')).toHaveLength(1);
    fixture.componentInstance.custom.set(false);
    await settle(fixture);
    await vi.waitFor(() => expect(later.querySelector("[data-hkui-default-icon]")).not.toBeNull());
    fixture.destroy();
  });

  it("전역 아이콘 설정을 바꾸면 기본 아이콘이 바뀐다", async () => {
    const fixture = TestBed.createComponent(IconHost);
    await settle(fixture);
    const auto = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>("#auto")!;
    configureIcons({ info: '<svg class="custom-info" viewBox="0 0 24 24"></svg>' });
    await settle(fixture);
    expect(auto.querySelector("[data-hkui-default-icon] svg.custom-info")).not.toBeNull();
    resetIcons();
    await settle(fixture);
    expect(auto.querySelector(".custom-info")).toBeNull();
    fixture.destroy();
  });
});
