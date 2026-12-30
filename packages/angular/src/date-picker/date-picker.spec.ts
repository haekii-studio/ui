import { Component, signal, ViewEncapsulation } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { By } from "@angular/platform-browser";
import axe from "axe-core";
import { vi } from "vitest";
import { userEvent } from "vitest/browser";
import { formatter, parseIso, toIso, today } from "@haekii-studio/ui/core/date";
import { configureIcons, resetIcons } from "@haekii-studio/ui/core/icons";
import { HkuiField } from "../field/field";
import { HkuiDatePicker } from "./date-picker";

// 팝업은 화면에 고정해 띄우므로(strategy: fixed) 스크롤로 끌어올 수 없다. 실제 크기로 그려 화면 안에 놓이게 디자인 시스템 CSS를 불러온다.
// 운영체제 다크 설정에 따라 대비 검사가 흔들리지 않게 컬러 스킴을 라이트로 고정한다.
@Component({
  imports: [HkuiDatePicker],
  encapsulation: ViewEncapsulation.None,
  styles: `
    @import "@haekii-studio/ui-angular/styles.css";
  `,
  template: `
    <main data-hkui-color-scheme="light">
      <button type="button" class="outside">바깥</button>
      <div
        hkuiDatePicker
        label="마감일"
        name="due"
        size="s"
        variant="filled"
        material="frost"
        depth="raised"
        presentation="popover"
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
  readonly value = signal<string | undefined>("2026-06-15");
  readonly min = signal<string | undefined>(undefined);
  readonly max = signal<string | undefined>(undefined);
  readonly invalid = signal(false);
  readonly warning = signal(false);
  readonly valid = signal(false);
  readonly required = signal(false);
  readonly disabled = signal(false);
}

@Component({
  imports: [HkuiField, HkuiDatePicker],
  template: `
    <main data-hkui-color-scheme="light">
      <div hkuiField label="마감일" required warningMessage="주말입니다.">
        <div hkuiDatePicker name="due" [(value)]="value"></div>
      </div>
      <div hkuiField label="시작일" successMessage="선택 가능한 날짜입니다.">
        <div hkuiDatePicker name="start" [(value)]="value"></div>
      </div>
    </main>
  `,
})
class FieldStateHost {
  readonly value = signal<string | undefined>("2026-06-15");
}

@Component({
  imports: [HkuiDatePicker],
  template: `
    <main>
      <div hkuiDatePicker label="회의 날짜" inline name="meeting" [(value)]="value"></div>
    </main>
  `,
})
class InlineHost {
  readonly value = signal<string | undefined>("2026-06-15");
}

@Component({
  imports: [HkuiDatePicker],
  template: `
    <main>
      <div hkuiDatePicker label="마감일" presentation="sheet" [(value)]="value"></div>
    </main>
  `,
})
class SheetHost {
  readonly value = signal<string | undefined>("2026-06-15");
}

@Component({
  imports: [HkuiDatePicker],
  template: `
    <main>
      <div hkuiDatePicker id="default" label="마감일"></div>
      <div hkuiDatePicker id="custom" label="시작일" [icon]="icon"></div>
      <div hkuiDatePicker id="inline" label="회의 날짜" inline></div>
    </main>
  `,
})
class IconHost {
  readonly icon = '<svg class="mine" viewBox="0 0 24 24"></svg>';
}

// 보이는 날짜 글자는 브라우저의 Intl 데이터가 정한다. 같은 형식으로 만들어 비교한다.
const shown = (iso: string) => formatter("ko-KR").value(parseIso(iso)!);

// 테스트 틀은 이벤트 뒤에 화면을 저절로 다시 그리지 않으므로 직접 그린다.
const settle = async (fixture: { detectChanges(): void; whenStable(): Promise<unknown> }) => {
  await new Promise((resolve) => setTimeout(resolve, 30));
  fixture.detectChanges();
  await fixture.whenStable();
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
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
    trigger: () => query<HTMLButtonElement>(".hkui-date-picker-trigger")!,
    popup: () => query<HTMLElement>(".hkui-date-picker-popup")!,
    title: () => query<HTMLElement>(".hkui-date-picker-title")!,
    day: (iso: string) => query<HTMLButtonElement>(`.hkui-date-picker-day[data-date="${iso}"]`)!,
    focusedDate: () => (document.activeElement as HTMLElement | null)?.dataset["date"],
  };
}

describe("HkuiDatePicker", () => {
  it("디자인 시스템 마크업으로 고른 날짜를 보이고 팝업 연결을 갖는다", async () => {
    const { element, trigger, popup } = await setup(Host);
    const root = element.querySelector<HTMLElement>(".hkui-date-picker")!;
    expect(root.dataset["size"]).toBe("s");
    expect(root.dataset["variant"]).toBe("filled");
    expect(root.dataset["depth"]).toBe("raised");
    expect(element.querySelector(".hkui-date-picker-value")!.textContent?.trim()).toBe(
      shown("2026-06-15"),
    );
    expect(trigger().getAttribute("aria-label")).toBe(`마감일, ${shown("2026-06-15")}`);
    expect(trigger().getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(trigger().getAttribute("aria-controls")).toBe(popup().id);
    expect(popup().hidden).toBe(true);
    expect(popup().dataset["material"]).toBe("frost");
    expect(element.querySelector<HTMLInputElement>('input[type="hidden"]')!.value).toBe(
      "2026-06-15",
    );
  });

  it("누르면 팝업이 열려 고른 날짜에 초점이 가고, 날짜를 누르면 값이 바뀌고 닫힌다", async () => {
    const { fixture, element, trigger, popup, title, day, focusedDate } = await setup(Host);
    await userEvent.click(trigger());
    await settle(fixture);
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    expect(popup().hidden).toBe(false);
    expect(title().textContent?.trim()).toBe("2026년 6월");
    expect(focusedDate()).toBe("2026-06-15");
    expect(popup().getAttribute("role")).toBe("dialog");
    expect(popup().hasAttribute("aria-labelledby")).toBe(false);
    // 팝업 위치는 기계가 Floating UI로 계산해 틀에 넣는다.
    expect(
      element.querySelector<HTMLElement>(".hkui-date-picker-positioner")!.style.position,
    ).not.toBe("");
    expect(day("2026-06-15").parentElement!.getAttribute("aria-selected")).toBe("true");
    // @starting-style 진입 페이드가 끝난 뒤 색 대비를 검사한다.
    await vi.waitFor(() => expect(getComputedStyle(popup()).opacity).toBe("1"));
    expect((await axe.run(element)).violations).toEqual([]);

    await userEvent.click(day("2026-06-20"));
    await settle(fixture);
    expect(fixture.componentInstance.value()).toBe("2026-06-20");
    expect(popup().hidden).toBe(true);
    expect(document.activeElement).toBe(trigger());
  });

  it("값이 없으면 오늘에 초점이 가고 오늘을 aria-current로 알린다", async () => {
    const { fixture, trigger, day, focusedDate } = await setup(Host);
    fixture.componentInstance.value.set(undefined);
    await settle(fixture);
    await userEvent.click(trigger());
    await settle(fixture);
    const now = toIso(today());
    expect(focusedDate()).toBe(now);
    expect(day(now).getAttribute("aria-current")).toBe("date");
  });

  it("방향키·Home·End·PageUp·PageDown으로 초점을 옮기고 Enter로 고른다", async () => {
    const { fixture, trigger, title, focusedDate } = await setup(Host);
    trigger().focus();
    await userEvent.keyboard("{ArrowDown}");
    await settle(fixture);
    expect(focusedDate()).toBe("2026-06-15");
    const press = async (keys: string, expected: string) => {
      await userEvent.keyboard(keys);
      await settle(fixture);
      expect(focusedDate()).toBe(expected);
    };
    await press("{ArrowRight}", "2026-06-16");
    await press("{ArrowLeft}{ArrowLeft}", "2026-06-14");
    await press("{ArrowDown}", "2026-06-21");
    await press("{ArrowUp}", "2026-06-14");
    await press("{End}", "2026-06-20");
    await press("{Home}", "2026-06-14");
    await press("{PageDown}", "2026-07-14");
    expect(title().textContent?.trim()).toBe("2026년 7월");
    await press("{PageUp}{PageUp}", "2026-05-14");
    await press("{Shift>}{PageDown}{/Shift}", "2027-05-14");
    await userEvent.keyboard("{Enter}");
    await settle(fixture);
    expect(fixture.componentInstance.value()).toBe("2027-05-14");
    expect(document.activeElement).toBe(trigger());
  });

  it("Esc는 고르지 않고 닫고, 바깥을 누르면 닫힌다", async () => {
    const { fixture, element, trigger, popup } = await setup(Host);
    await userEvent.click(trigger());
    await settle(fixture);
    await userEvent.keyboard("{ArrowRight}{Escape}");
    await settle(fixture);
    expect(popup().hidden).toBe(true);
    expect(fixture.componentInstance.value()).toBe("2026-06-15");
    expect(document.activeElement).toBe(trigger());

    await userEvent.click(trigger());
    await settle(fixture);
    expect(popup().hidden).toBe(false);
    await userEvent.click(element.querySelector<HTMLButtonElement>(".outside")!);
    await settle(fixture);
    expect(popup().hidden).toBe(true);
  });

  it("min·max 밖의 날짜는 막고, 키보드 초점도 범위 안에 둔다", async () => {
    const { fixture, trigger, day, focusedDate } = await setup(Host);
    fixture.componentInstance.min.set("2026-06-10");
    fixture.componentInstance.max.set("2026-06-20");
    await settle(fixture);
    await userEvent.click(trigger());
    await settle(fixture);
    expect(day("2026-06-09").disabled).toBe(true);
    expect(day("2026-06-21").disabled).toBe(true);
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await settle(fixture);
    expect(focusedDate()).toBe("2026-06-20");
    await userEvent.keyboard("{PageUp}");
    await settle(fixture);
    expect(focusedDate()).toBe("2026-06-10");
    day("2026-06-21").click();
    await settle(fixture);
    expect(fixture.componentInstance.value()).toBe("2026-06-15");
  });

  it("오류 상태는 여는 칸에 aria-invalid를 주고, 비활성은 열리지 않는다", async () => {
    const { fixture, trigger, popup } = await setup(Host);
    fixture.componentInstance.invalid.set(true);
    await settle(fixture);
    expect(trigger().getAttribute("aria-invalid")).toBe("true");
    fixture.componentInstance.disabled.set(true);
    await settle(fixture);
    expect(trigger().disabled).toBe(true);
    trigger().click();
    await settle(fixture);
    expect(popup().hidden).toBe(true);
  });

  it("required·warning·valid 상태와 폼 필드 숨김 필수 텍스트를 연결한다", async () => {
    const { fixture, element, trigger } = await setup(Host);
    const root = element.querySelector<HTMLElement>(".hkui-date-picker")!;
    fixture.componentInstance.required.set(true);
    fixture.componentInstance.warning.set(true);
    await settle(fixture);
    expect(root.hasAttribute("data-required")).toBe(true);
    expect(trigger().hasAttribute("aria-required")).toBe(false);
    expect(trigger().hasAttribute("data-warning")).toBe(true);

    fixture.componentInstance.warning.set(false);
    fixture.componentInstance.valid.set(true);
    await settle(fixture);
    expect(trigger().hasAttribute("data-warning")).toBe(false);
    expect(trigger().hasAttribute("data-valid")).toBe(true);

    const fieldSetup = await setup(FieldStateHost);
    const [warnField, okField] = [
      ...fieldSetup.element.querySelectorAll<HTMLElement>(".hkui-field"),
    ];
    expect(warnField.querySelector(".hkui-field-sr-only")?.textContent?.trim()).toBe("(필수)");
    expect(
      warnField.querySelector(".hkui-date-picker-trigger")!.hasAttribute("aria-required"),
    ).toBe(false);
    expect(warnField.querySelector(".hkui-date-picker-trigger")!.hasAttribute("data-warning")).toBe(
      true,
    );
    expect(okField.querySelector(".hkui-date-picker-trigger")!.hasAttribute("data-valid")).toBe(
      true,
    );
    expect((await axe.run(fieldSetup.element)).violations).toEqual([]);
  });

  it("인라인 달력은 여는 칸 없이 바로 그리고 날짜를 누르면 값이 바뀐다", async () => {
    const { fixture, element, day, title } = await setup(InlineHost);
    const root = element.querySelector<HTMLElement>(".hkui-date-picker")!;
    expect(root.hasAttribute("data-inline")).toBe(true);
    expect(element.querySelector(".hkui-date-picker-trigger")).toBeNull();
    expect(element.querySelector(".hkui-date-picker-calendar")!.getAttribute("aria-label")).toBe(
      "회의 날짜",
    );
    await userEvent.click(day("2026-06-18"));
    await settle(fixture);
    expect(fixture.componentInstance.value()).toBe("2026-06-18");
    await userEvent.click(day("2026-07-01"));
    await settle(fixture);
    expect(title().textContent?.trim()).toBe("2026년 7월");
    expect((await axe.run(element)).violations).toEqual([]);
  });

  it("show()·hide()로 열고 닫고, Esc가 감싼 요소로 올라가지 않는다", async () => {
    const { fixture, element, popup, focusedDate } = await setup(Host);
    const escapes: KeyboardEvent[] = [];
    element.addEventListener("keydown", (event) => {
      if (event.key === "Escape") escapes.push(event);
    });
    const picker = fixture.debugElement.query(By.directive(HkuiDatePicker))
      .componentInstance as HkuiDatePicker;
    picker.show();
    await settle(fixture);
    expect(popup().hidden).toBe(false);
    expect(focusedDate()).toBe("2026-06-15");
    await userEvent.keyboard("{Escape}");
    await settle(fixture);
    expect(popup().hidden).toBe(true);
    expect(escapes).toEqual([]);
    picker.show();
    await settle(fixture);
    picker.hide();
    await settle(fixture);
    expect(popup().hidden).toBe(true);
  });

  it("기본 달력·꺾쇠 아이콘을 그리고, icon으로 달력 아이콘을 바꾸며, 전역 아이콘 설정을 따른다", async () => {
    const { element, fixture } = await setup(IconHost);
    const icon = () => element.querySelector<HTMLElement>("#default .hkui-date-picker-icon")!;
    expect(icon().localName).toBe("span");
    expect(icon().getAttribute("aria-hidden")).toBe("true");
    expect(icon().querySelector("svg")).not.toBeNull();
    const custom = element.querySelector<HTMLElement>("#custom .hkui-date-picker-icon")!;
    expect(custom.querySelectorAll("svg")).toHaveLength(1);
    expect(custom.querySelector("svg.mine")).not.toBeNull();
    const navs = element.querySelectorAll<HTMLElement>("#inline .hkui-date-picker-nav");
    expect(navs).toHaveLength(2);
    for (const nav of navs) expect(nav.querySelector("svg[data-flip-rtl]")).not.toBeNull();

    configureIcons({ calendar: '<svg class="custom-calendar" viewBox="0 0 24 24"></svg>' });
    await settle(fixture);
    expect(icon().querySelector("svg.custom-calendar")).not.toBeNull();
    resetIcons();
    await settle(fixture);
    expect(icon().querySelector(".custom-calendar")).toBeNull();
    fixture.destroy();
  });

  it("제목을 눌러 월·연도 보기를 오가며 과거 연도를 빠르게 고른다", async () => {
    const { fixture, element, trigger, popup, title, day } = await setup(Host);
    await userEvent.click(trigger());
    await settle(fixture);
    expect(title().textContent?.trim()).toBe("2026년 6월");

    await userEvent.click(title());
    await settle(fixture);
    expect(title().textContent?.trim()).toBe("2026년");
    expect((await axe.run(element)).violations).toEqual([]);

    await userEvent.click(title());
    await settle(fixture);
    expect(title().textContent?.trim()).toBe("2016년 – 2027년");
    expect((await axe.run(element)).violations).toEqual([]);

    await userEvent.click(element.querySelector<HTMLButtonElement>('[data-direction="prev"]')!);
    await settle(fixture);
    expect(title().textContent?.trim()).toBe("2004년 – 2015년");

    await userEvent.click(
      element.querySelector<HTMLButtonElement>('.hkui-date-picker-period[data-year="2010"]')!,
    );
    await settle(fixture);
    expect(title().textContent?.trim()).toBe("2010년");

    await userEvent.click(
      element.querySelector<HTMLButtonElement>('.hkui-date-picker-period[data-month="3"]')!,
    );
    await settle(fixture);
    expect(title().textContent?.trim()).toBe("2010년 3월");

    await userEvent.click(day("2010-03-12"));
    await settle(fixture);
    expect(fixture.componentInstance.value()).toBe("2010-03-12");
    expect(popup().hidden).toBe(true);
  });

  it("월·연도 보기에서 Esc는 팝업을 닫지 않고 한 단계씩 돌아가고 min·max 밖은 막는다", async () => {
    const { fixture, element, trigger, popup, title } = await setup(Host);
    fixture.componentInstance.min.set("2026-03-10");
    fixture.componentInstance.max.set("2026-09-20");
    await settle(fixture);

    await userEvent.click(trigger());
    await settle(fixture);
    await userEvent.click(title());
    await settle(fixture);
    expect(
      element.querySelector<HTMLButtonElement>('.hkui-date-picker-period[data-month="2"]')!
        .disabled,
    ).toBe(true);
    expect(
      element.querySelector<HTMLButtonElement>('.hkui-date-picker-period[data-month="10"]')!
        .disabled,
    ).toBe(true);

    await userEvent.click(title());
    await settle(fixture);
    expect(
      element.querySelector<HTMLButtonElement>('.hkui-date-picker-period[data-year="2025"]')!
        .disabled,
    ).toBe(true);

    await userEvent.keyboard("{Escape}");
    await settle(fixture);
    expect(popup().hidden).toBe(false);
    expect(title().textContent?.trim()).toBe("2026년");

    await userEvent.keyboard("{Escape}");
    await settle(fixture);
    expect(popup().hidden).toBe(false);
    expect(title().textContent?.trim()).toBe("2026년 6월");

    await userEvent.keyboard("{Escape}");
    await settle(fixture);
    expect(popup().hidden).toBe(true);
  });

  it("presentation='sheet'는 가림막·시트 속성으로 열고 바깥(가림막) 누르기로 닫힌다", async () => {
    const { fixture, element, trigger, popup } = await setup(SheetHost);
    const positioner = element.querySelector<HTMLElement>(".hkui-date-picker-positioner")!;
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
