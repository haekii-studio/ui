import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import axe from "axe-core";
import { HkuiTabs, HkuiTabsList, HkuiTabsPanel, HkuiTabsTab } from "./tabs";

const TABS = [
  { value: "overview", label: "개요", content: "프로젝트 목표와 일정을 확인합니다." },
  { value: "activity", label: "활동", content: "최근 변경 기록을 시간순으로 봅니다." },
  { value: "files", label: "파일", content: "첨부한 파일을 모아 봅니다.", disabled: true },
  { value: "settings", label: "설정", content: "알림과 공개 범위를 정합니다." },
];

@Component({
  imports: [HkuiTabs, HkuiTabsList, HkuiTabsTab, HkuiTabsPanel],
  template: `
    <div
      hkuiTabs
      label="문서 보기"
      size="s"
      depth="raised"
      [orientation]="orientation()"
      [(value)]="value"
    >
      <div hkuiTabsList>
        @for (tab of tabs; track tab.value) {
          <button hkuiTabsTab [value]="tab.value" [disabled]="!!tab.disabled">
            {{ tab.label }}
          </button>
        }
      </div>
      @for (tab of tabs; track tab.value) {
        <div hkuiTabsPanel [value]="tab.value">{{ tab.content }}</div>
      }
    </div>
  `,
})
class Host {
  readonly tabs = TABS;
  readonly value = signal<string | undefined>(undefined);
  readonly orientation = signal<"horizontal" | "vertical">("horizontal");
}

@Component({
  imports: [HkuiTabs, HkuiTabsList, HkuiTabsTab],
  template: `
    <div hkuiTabs label="기간" variant="filled" [(value)]="value">
      <div hkuiTabsList>
        <button hkuiTabsTab value="day">일간</button>
        <button hkuiTabsTab value="week">주간</button>
        <button hkuiTabsTab value="month">월간</button>
      </div>
    </div>
  `,
})
class ListOnlyHost {
  readonly value = signal<string | undefined>("week");
}

// 탭 기계는 이벤트를 다음 마이크로태스크에서 처리하고 초점은 다음 프레임에 옮기므로, 잠시 기다린 뒤 다시 그린다.
const settle = async (fixture: { detectChanges(): void; whenStable(): Promise<unknown> }) => {
  await new Promise((resolve) => setTimeout(resolve, 30));
  fixture.detectChanges();
  await fixture.whenStable();
};

@Component({
  imports: [HkuiTabs, HkuiTabsList, HkuiTabsTab],
  template: `
    <div dir="rtl">
      <div hkuiTabs label="기간" [(value)]="value">
        <div hkuiTabsList>
          <button hkuiTabsTab value="day">일간</button>
          <button hkuiTabsTab value="week">주간</button>
          <button hkuiTabsTab value="month">월간</button>
        </div>
      </div>
    </div>
  `,
})
class RtlHost {
  readonly value = signal<string | undefined>(undefined);
}

async function setup() {
  const fixture = TestBed.createComponent(Host);
  await settle(fixture);
  const element = fixture.nativeElement as HTMLElement;
  const tabs = [...element.querySelectorAll<HTMLButtonElement>(".hkui-tabs-tab")];
  const panels = [...element.querySelectorAll<HTMLElement>(".hkui-tabs-panel")];
  const press = async (key: string) => {
    (document.activeElement as HTMLElement).dispatchEvent(
      new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
    );
    await settle(fixture);
  };
  return { fixture, element, tabs, panels, press };
}

describe("HkuiTabs", () => {
  it("탭 목록과 패널을 잇고 처음 쓸 수 있는 탭을 고른다", async () => {
    const { element, tabs, panels } = await setup();
    const root = element.querySelector<HTMLElement>(".hkui-tabs")!;
    const list = element.querySelector<HTMLElement>(".hkui-tabs-list")!;
    expect(root.dataset["size"]).toBe("s");
    expect(root.dataset["depth"]).toBe("raised");
    expect(list.getAttribute("role")).toBe("tablist");
    expect(list.getAttribute("aria-label")).toBe("문서 보기");
    expect(list.hasAttribute("aria-orientation")).toBe(false);
    expect(tabs.map((tab) => tab.getAttribute("role"))).toEqual(["tab", "tab", "tab", "tab"]);
    expect(tabs.map((tab) => tab.type)).toEqual(["button", "button", "button", "button"]);
    expect(tabs.map((tab) => tab.getAttribute("aria-selected"))).toEqual([
      "true",
      "false",
      "false",
      "false",
    ]);
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1, -1, -1]);
    expect(tabs[2].disabled).toBe(true);
    tabs.forEach((tab, index) => {
      expect(tab.getAttribute("aria-controls")).toBe(panels[index].id);
      expect(panels[index].getAttribute("aria-labelledby")).toBe(tab.id);
      expect(panels[index].getAttribute("role")).toBe("tabpanel");
    });
    expect(panels.map((panel) => panel.hidden)).toEqual([false, true, true, true]);
    expect((await axe.run(element)).violations).toEqual([]);
  });

  it("탭을 누르면 값과 패널이 바뀐다", async () => {
    const { fixture, tabs, panels } = await setup();
    tabs[1].click();
    await settle(fixture);
    expect(fixture.componentInstance.value()).toBe("activity");
    expect(tabs[1].getAttribute("aria-selected")).toBe("true");
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([-1, 0, -1, -1]);
    expect(panels.map((panel) => panel.hidden)).toEqual([true, false, true, true]);
  });

  it("방향키·Home·End로 옮기며 고르고 비활성 탭은 건너뛴다", async () => {
    const { fixture, tabs, press } = await setup();
    const value = () => fixture.componentInstance.value();
    tabs[0].focus();
    await press("ArrowRight");
    expect(value()).toBe("activity");
    expect(document.activeElement).toBe(tabs[1]);
    await press("ArrowRight");
    expect(value()).toBe("settings");
    expect(document.activeElement).toBe(tabs[3]);
    await press("ArrowRight");
    expect(value()).toBe("overview");
    await press("ArrowLeft");
    expect(value()).toBe("settings");
    await press("Home");
    expect(value()).toBe("overview");
    await press("End");
    expect(value()).toBe("settings");
    await press("ArrowDown");
    expect(value()).toBe("settings");
  });

  it("세로 목록은 위아래 방향키로 옮긴다", async () => {
    const { fixture, element, tabs, press } = await setup();
    fixture.componentInstance.orientation.set("vertical");
    await settle(fixture);
    const value = () => fixture.componentInstance.value();
    expect(element.querySelector<HTMLElement>(".hkui-tabs")!.dataset["orientation"]).toBe(
      "vertical",
    );
    expect(element.querySelector(".hkui-tabs-list")!.getAttribute("aria-orientation")).toBe(
      "vertical",
    );
    tabs[0].focus();
    await press("ArrowDown");
    expect(value()).toBe("activity");
    await press("ArrowUp");
    expect(value()).toBe("overview");
    await press("ArrowRight");
    expect(value()).toBe("overview");
  });

  it("바깥 값을 바꾸면 고른 탭과 패널이 따라 바뀐다", async () => {
    const { fixture, tabs, panels } = await setup();
    fixture.componentInstance.value.set("settings");
    await settle(fixture);
    expect(tabs[3].getAttribute("aria-selected")).toBe("true");
    expect(panels[3].hidden).toBe(false);
    expect(panels[0].hidden).toBe(true);
  });

  it("패널 없이 탭 목록만 쓰면 탭이 패널을 가리키지 않는다", async () => {
    const fixture = TestBed.createComponent(ListOnlyHost);
    await settle(fixture);
    const element = fixture.nativeElement as HTMLElement;
    const tabs = [...element.querySelectorAll<HTMLButtonElement>(".hkui-tabs-tab")];
    expect(element.querySelector<HTMLElement>(".hkui-tabs")!.dataset["variant"]).toBe("filled");
    expect(tabs.map((tab) => tab.getAttribute("aria-selected"))).toEqual([
      "false",
      "true",
      "false",
    ]);
    expect(tabs.some((tab) => tab.hasAttribute("aria-controls"))).toBe(false);
    tabs[2].click();
    await settle(fixture);
    expect(fixture.componentInstance.value()).toBe("month");
    expect((await axe.run(element)).violations).toEqual([]);
  });

  it("오른쪽에서 왼쪽으로 쓰는 문서에서는 좌우 방향키가 뒤바뀐다", async () => {
    const fixture = TestBed.createComponent(RtlHost);
    await settle(fixture);
    const element = fixture.nativeElement as HTMLElement;
    const tabs = [...element.querySelectorAll<HTMLButtonElement>(".hkui-tabs-tab")];
    tabs[0].focus();
    const press = async (key: string) => {
      (document.activeElement as HTMLElement).dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
      );
      await settle(fixture);
    };
    await press("ArrowLeft");
    expect(fixture.componentInstance.value()).toBe("week");
    expect(document.activeElement).toBe(tabs[1]);
    await press("ArrowRight");
    expect(fixture.componentInstance.value()).toBe("day");
  });

  it("고른 탭이 막혀 있으면 처음 쓸 수 있는 탭이 Tab 초점을 받는다", async () => {
    const { fixture, tabs } = await setup();
    fixture.componentInstance.value.set("files");
    await settle(fixture);
    expect(tabs.map((tab) => tab.tabIndex)).toEqual([0, -1, -1, -1]);
  });
});
