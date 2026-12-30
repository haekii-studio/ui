import { Component, signal, ViewEncapsulation } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { By } from "@angular/platform-browser";
import axe from "axe-core";
import { userEvent } from "vitest/browser";
import { configureIcons, resetIcons } from "@haekii-studio/ui/core/icons";
import { parseTime, timeFormatter } from "@haekii-studio/ui/core/time";
import { HkuiField } from "../field/field";
import { HkuiTimePicker } from "./time-picker";

@Component({
  imports: [HkuiTimePicker],
  encapsulation: ViewEncapsulation.None,
  styles: `
    @import "@haekii-studio/ui-angular/styles.css";
  `,
  template: `
    <main data-hkui-color-scheme="light">
      <button type="button" class="outside">바깥</button>
      <div
        hkuiTimePicker
        label="회의 시간"
        name="meetingTime"
        size="s"
        variant="filled"
        material="frost"
        depth="raised"
        [hourCycle]="hourCycle()"
        [step]="step()"
        [min]="min()"
        [max]="max()"
        [invalid]="invalid()"
        [warning]="warning()"
        [valid]="valid()"
        [required]="required()"
        [disabled]="disabled()"
        [(value)]="value"
      ></div>
    </main>
  `,
})
class Host {
  readonly value = signal<string | undefined>("09:30");
  readonly hourCycle = signal<"12" | "24">("12");
  readonly step = signal(15);
  readonly min = signal<string | undefined>(undefined);
  readonly max = signal<string | undefined>(undefined);
  readonly invalid = signal(false);
  readonly warning = signal(false);
  readonly valid = signal(false);
  readonly required = signal(false);
  readonly disabled = signal(false);
}

@Component({
  imports: [HkuiTimePicker],
  template: `
    <main>
      <div
        hkuiTimePicker
        label="무음 시작"
        inline
        hourCycle="24"
        [step]="15"
        name="quiet"
        [(value)]="value"
      ></div>
    </main>
  `,
})
class InlineHost {
  readonly value = signal<string | undefined>("09:00");
}

@Component({
  imports: [HkuiField, HkuiTimePicker],
  template: `
    <main>
      <div
        hkuiField
        label="알림 시각"
        description="매일 이 시각에 알립니다."
        [required]="required()"
        [warning]="warning()"
        [valid]="valid()"
        [error]="error()"
        [disabled]="disabled()"
      >
        <div hkuiTimePicker name="alertAt" [(value)]="value"></div>
      </div>
    </main>
  `,
})
class FieldHost {
  readonly required = signal(false);
  readonly warning = signal(false);
  readonly valid = signal(false);
  readonly error = signal<string | undefined>(undefined);
  readonly disabled = signal(false);
  readonly value = signal<string | undefined>("09:00");
}

@Component({
  imports: [HkuiTimePicker],
  template: `
    <main>
      <div hkuiTimePicker label="알림 시각" presentation="sheet" [(value)]="value"></div>
    </main>
  `,
})
class SheetHost {
  readonly value = signal<string | undefined>("09:30");
}

const shown = (iso: string, hourCycle: "12" | "24" = "12") =>
  timeFormatter("ko-KR", hourCycle).value(parseTime(iso)!);

const settle = async (fixture: { detectChanges(): void; whenStable(): Promise<unknown> }) => {
  await new Promise((resolve) => setTimeout(resolve, 30));
  fixture.detectChanges();
  await fixture.whenStable();
};

async function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  await settle(fixture);
  const element = fixture.nativeElement as HTMLElement;
  document.body.append(element);
  const query = <E extends Element>(selector: string) => element.querySelector<E>(selector);
  return {
    fixture,
    element,
    trigger: () => query<HTMLButtonElement>(".hkui-time-picker-trigger")!,
    popup: () => query<HTMLElement>(".hkui-time-picker-popup")!,
    confirm: () => query<HTMLButtonElement>(".hkui-time-picker-confirm")!,
    option: (column: "meridiem" | "hour" | "minute", value: string) =>
      query<HTMLElement>(
        `.hkui-time-picker-list[data-part="${column}"] .hkui-time-picker-option[data-value="${value}"]`,
      )!,
  };
}

describe("HkuiTimePicker", () => {
  it("디자인 시스템 마크업으로 고른 시각을 보이고 팝업 연결을 갖는다", async () => {
    const { element, trigger, popup } = await setup(Host);
    const root = element.querySelector<HTMLElement>(".hkui-time-picker")!;
    expect(root.dataset["size"]).toBe("s");
    expect(root.dataset["variant"]).toBe("filled");
    expect(root.dataset["depth"]).toBe("raised");
    expect(element.querySelector(".hkui-time-picker-value")!.textContent?.trim()).toBe(
      shown("09:30"),
    );
    expect(trigger().getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger().getAttribute("aria-controls")).toBe(popup().id);
    expect(popup().hidden).toBe(true);
    expect(popup().dataset["material"]).toBe("frost");
  });

  it("누르면 팝업이 열리고 오전/오후·시·분 선택 후 확인으로 닫힌다", async () => {
    const { fixture, element, trigger, popup, option, confirm } = await setup(Host);
    await userEvent.click(trigger());
    await settle(fixture);
    expect(popup().hidden).toBe(false);
    expect((await axe.run(element)).violations).toEqual([]);

    await userEvent.click(option("meridiem", "pm"));
    await settle(fixture);
    expect(fixture.componentInstance.value()).toBe("21:30");

    await userEvent.click(option("hour", "14"));
    await settle(fixture);
    expect(fixture.componentInstance.value()).toBe("14:30");

    await userEvent.click(option("minute", "45"));
    await settle(fixture);
    expect(fixture.componentInstance.value()).toBe("14:45");

    await userEvent.click(confirm());
    await settle(fixture);
    expect(popup().hidden).toBe(true);
    expect(document.activeElement).toBe(trigger());
  });

  it("24시간제는 오전/오후 열 없이 시·분 두 열만 그리고 자정을 00:00으로 표시한다", async () => {
    const { fixture, element, trigger } = await setup(Host);
    fixture.componentInstance.hourCycle.set("24");
    fixture.componentInstance.value.set("00:00");
    await settle(fixture);
    expect(element.querySelector(".hkui-time-picker-value")!.textContent?.trim()).toBe("00:00");
    await userEvent.click(trigger());
    await settle(fixture);
    expect(element.querySelector('.hkui-time-picker-list[data-part="meridiem"]')).toBeNull();
    expect(element.querySelectorAll(".hkui-time-picker-list")).toHaveLength(2);
  });

  it("방향키로 열과 항목을 옮기고 Enter로 확정한다", async () => {
    const { fixture, trigger, popup } = await setup(Host);
    fixture.componentInstance.hourCycle.set("24");
    fixture.componentInstance.value.set("09:00");
    await settle(fixture);
    trigger().focus();
    await userEvent.keyboard("{ArrowDown}");
    await settle(fixture);
    expect(popup().hidden).toBe(false);
    await userEvent.keyboard("{ArrowDown}{Space}{ArrowRight}{ArrowDown}{Enter}");
    await settle(fixture);
    expect(fixture.componentInstance.value()).toBe("10:15");
    expect(popup().hidden).toBe(true);
  });

  it("min·max 밖의 항목은 비활성 처리하고 show()·hide()로 열고 닫는다", async () => {
    const { fixture, popup, option } = await setup(Host);
    fixture.componentInstance.hourCycle.set("24");
    fixture.componentInstance.min.set("09:30");
    fixture.componentInstance.max.set("12:00");
    await settle(fixture);
    const picker = fixture.debugElement.query(By.directive(HkuiTimePicker))
      .componentInstance as HkuiTimePicker;
    picker.show();
    await settle(fixture);
    expect(option("hour", "8").getAttribute("aria-disabled")).toBe("true");
    expect(option("hour", "13").getAttribute("aria-disabled")).toBe("true");
    picker.hide();
    await settle(fixture);
    expect(popup().hidden).toBe(true);
  });

  it("인라인 패널은 여는 칸 없이 바로 그리고 값이 바뀐다", async () => {
    const { fixture, element, option } = await setup(InlineHost);
    expect(element.querySelector(".hkui-time-picker-trigger")).toBeNull();
    await userEvent.click(option("minute", "30"));
    await settle(fixture);
    expect(fixture.componentInstance.value()).toBe("09:30");
    expect((await axe.run(element)).violations).toEqual([]);
  });

  it("폼 필드 안에서 여는 버튼에 라벨·도움말·오류·비활성이 이어진다", async () => {
    const { fixture, element, trigger } = await setup(FieldHost);
    const field = element.querySelector<HTMLElement>(".hkui-field")!;
    expect(field.querySelector("label")!.htmlFor).toBe(trigger().id);
    expect(trigger().getAttribute("aria-describedby")).toBe(
      field.querySelector(".hkui-field-description")!.id,
    );
    fixture.componentInstance.error.set("시각을 골라 주세요.");
    fixture.componentInstance.disabled.set(true);
    await settle(fixture);
    expect(trigger().getAttribute("aria-invalid")).toBe("true");
    expect(trigger().disabled).toBe(true);
    expect((await axe.run(element)).violations).toEqual([]);
  });

  it("필수 상태는 button 트리거에 aria-required 대신 라벨 숨김 텍스트로 알리고 warning·valid 우선순위를 지킨다", async () => {
    const { fixture, element, trigger } = await setup(FieldHost);
    const field = element.querySelector<HTMLElement>(".hkui-field")!;
    const root = element.querySelector<HTMLElement>(".hkui-time-picker")!;
    fixture.componentInstance.required.set(true);
    fixture.componentInstance.warning.set(true);
    await settle(fixture);
    expect(field.querySelector(".hkui-field-sr-only")?.textContent?.trim()).toBe("(필수)");
    expect(trigger().hasAttribute("aria-required")).toBe(false);
    expect(root.hasAttribute("data-required")).toBe(true);
    expect(trigger().hasAttribute("data-warning")).toBe(true);

    fixture.componentInstance.warning.set(false);
    fixture.componentInstance.valid.set(true);
    await settle(fixture);
    expect(trigger().hasAttribute("data-warning")).toBe(false);
    expect(trigger().hasAttribute("data-valid")).toBe(true);

    fixture.componentInstance.error.set("범위를 벗어났습니다.");
    await settle(fixture);
    expect(trigger().getAttribute("aria-invalid")).toBe("true");
    expect(trigger().hasAttribute("data-warning")).toBe(false);
    expect(trigger().hasAttribute("data-valid")).toBe(false);
    expect((await axe.run(element)).violations).toEqual([]);
  });

  it("전역 아이콘 설정을 따른다", async () => {
    const { fixture, element } = await setup(Host);
    configureIcons({ clock: '<svg class="custom-clock" viewBox="0 0 24 24"></svg>' });
    await settle(fixture);
    expect(element.querySelector(".hkui-time-picker-icon svg.custom-clock")).not.toBeNull();
    resetIcons();
    await settle(fixture);
    expect(element.querySelector(".custom-clock")).toBeNull();
  });

  it("presentation='sheet'는 가림막·시트 속성으로 열고 바깥(가림막) 누르기로 닫힌다", async () => {
    const { fixture, element, trigger, popup } = await setup(SheetHost);
    const positioner = element.querySelector<HTMLElement>(".hkui-time-picker-positioner")!;
    expect(positioner.hasAttribute("data-sheet")).toBe(true);
    expect(positioner.hasAttribute("data-open")).toBe(false);

    await userEvent.click(trigger());
    await settle(fixture);
    expect(positioner.hasAttribute("data-open")).toBe(true);
    expect(positioner.hasAttribute("data-hkui-sheet-open")).toBe(true);
    expect(popup().hidden).toBe(false);
    expect((await axe.run(element)).violations).toEqual([]);

    positioner.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    positioner.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await settle(fixture);
    expect(positioner.hasAttribute("data-open")).toBe(false);
    expect(popup().hidden).toBe(true);
  });
});
