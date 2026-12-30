import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { configureIcons, resetIcons } from "@haekii-studio/ui/core/icons";
import { timeFormatter, parseTime } from "@haekii-studio/ui/core/time";
import { Field } from "../field/field";
import { TimePicker } from "./time-picker";

const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

const shown = (iso: string, hourCycle: "12" | "24" = "12") =>
  timeFormatter("ko-KR", hourCycle).value(parseTime(iso)!);

const parts = (container: HTMLElement) => ({
  trigger: () => container.querySelector<HTMLButtonElement>(".hkui-time-picker-trigger")!,
  value: () => container.querySelector<HTMLElement>(".hkui-time-picker-value")!,
  popup: () => container.querySelector<HTMLElement>(".hkui-time-picker-popup"),
  confirm: () => container.querySelector<HTMLButtonElement>(".hkui-time-picker-confirm")!,
  option: (column: "meridiem" | "hour" | "minute", value: string) =>
    container.querySelector<HTMLElement>(
      `.hkui-time-picker-list[data-part="${column}"] .hkui-time-picker-option[data-value="${value}"]`,
    )!,
});

describe("TimePicker", () => {
  it("디자인 시스템 마크업으로 고른 시각을 보이고 팝업 연결을 갖는다", async () => {
    const { container } = await render(
      <TimePicker
        label="회의 시간"
        defaultValue="09:30"
        size="s"
        variant="filled"
        depth="raised"
      />,
    );
    const { trigger, value } = parts(container);
    const root = container.querySelector<HTMLElement>(".hkui-time-picker")!;
    expect(root.dataset.size).toBe("s");
    expect(root.dataset.variant).toBe("filled");
    expect(root.dataset.depth).toBe("raised");
    expect(value().textContent).toBe(shown("09:30"));
    expect(trigger().getAttribute("aria-label")).toBe(`회의 시간, ${shown("09:30")}`);
    expect(trigger().getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
  });

  it("값이 없으면 플레이스홀더를 흐리게 보인다", async () => {
    const { container } = await render(<TimePicker label="회의 시간" placeholder="골라 주세요" />);
    expect(parts(container).value().textContent).toBe("골라 주세요");
    expect(parts(container).value().hasAttribute("data-placeholder")).toBe(true);
  });

  it("누르면 팝업이 열리고 오전/오후·시·분 선택 후 확인으로 닫힌다", async () => {
    const onValueChange = vi.fn();
    const { container } = await render(
      <main>
        <TimePicker
          label="회의 시간"
          defaultValue="09:30"
          step={15}
          material="frost"
          onValueChange={onValueChange}
        />
      </main>,
    );
    const { trigger, popup, option, confirm } = parts(container);
    await userEvent.click(trigger());
    await settle();
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    expect(popup()?.getAttribute("role")).toBe("dialog");
    expect(popup()?.dataset.material).toBe("frost");
    expect((await axe.run(container)).violations).toEqual([]);

    await userEvent.click(option("meridiem", "pm"));
    await settle();
    expect(onValueChange).toHaveBeenCalledWith("21:30");

    await userEvent.click(option("hour", "14"));
    await settle();
    expect(onValueChange).toHaveBeenCalledWith("14:30");

    await userEvent.click(option("minute", "45"));
    await settle();
    expect(onValueChange).toHaveBeenCalledWith("14:45");

    await userEvent.click(confirm());
    await settle();
    expect(popup()!.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger());
    expect(parts(container).value().textContent).toBe(shown("14:45"));
  });

  it("24시간제는 오전/오후 열 없이 시·분 두 열만 그린다", async () => {
    const { container } = await render(
      <TimePicker label="무음 시작" hourCycle="24" defaultValue="00:00" step={30} />,
    );
    expect(parts(container).value().textContent).toBe("00:00");
    await userEvent.click(parts(container).trigger());
    await settle();
    expect(container.querySelector('.hkui-time-picker-list[data-part="meridiem"]')).toBeNull();
    expect(container.querySelectorAll(".hkui-time-picker-list")).toHaveLength(2);
    expect(
      container.querySelectorAll(
        '.hkui-time-picker-list[data-part="minute"] .hkui-time-picker-option',
      ),
    ).toHaveLength(2);
  });

  it("방향키로 열과 항목을 옮기고 Enter로 확정한다", async () => {
    const onValueChange = vi.fn();
    const { container } = await render(
      <TimePicker
        label="시작"
        hourCycle="24"
        defaultValue="09:00"
        step={15}
        onValueChange={onValueChange}
      />,
    );
    const { trigger, popup } = parts(container);
    trigger().focus();
    await userEvent.keyboard("{ArrowDown}");
    await settle();
    expect(popup()!.hidden).toBe(false);
    await userEvent.keyboard("{ArrowDown}{Space}{ArrowRight}{ArrowDown}{Enter}");
    await settle();
    expect(onValueChange).toHaveBeenCalledWith("10:15");
    expect(popup()!.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger());
  });

  it("Esc와 바깥 누르기로 팝업을 닫는다", async () => {
    const { container } = await render(
      <div>
        <button type="button">바깥</button>
        <TimePicker label="알림 시간" defaultValue="09:00" presentation="popover" />
      </div>,
    );
    const { trigger, popup } = parts(container);
    await userEvent.click(trigger());
    await settle();
    await userEvent.keyboard("{Escape}");
    await settle();
    expect(popup()!.hidden).toBe(true);

    await userEvent.click(trigger());
    await settle();
    await userEvent.click(container.querySelector("div > button")!);
    await settle();
    expect(popup()!.hidden).toBe(true);
  });

  it("min·max 밖의 항목은 비활성 처리된다", async () => {
    const { container } = await render(
      <TimePicker
        label="예약 시간"
        hourCycle="24"
        defaultValue="10:00"
        min="09:30"
        max="12:00"
        step={15}
      />,
    );
    await userEvent.click(parts(container).trigger());
    await settle();
    expect(parts(container).option("hour", "8").getAttribute("aria-disabled")).toBe("true");
    expect(parts(container).option("hour", "13").getAttribute("aria-disabled")).toBe("true");
    expect(parts(container).option("hour", "10").getAttribute("aria-disabled")).toBeNull();
  });

  it("인라인 패널은 여는 칸 없이 바로 그리고 제어 값으로 동작한다", async () => {
    function Inline() {
      const [value, setValue] = useState("09:00");
      return (
        <main>
          <TimePicker
            label="회의 시간"
            inline
            step={15}
            hourCycle="24"
            value={value}
            onValueChange={setValue}
            name="meeting"
          />
          <output>{value}</output>
        </main>
      );
    }
    const { container } = await render(<Inline />);
    expect(container.querySelector(".hkui-time-picker-trigger")).toBeNull();
    await userEvent.click(parts(container).option("minute", "30"));
    await settle();
    expect(container.querySelector("output")!.textContent).toBe("09:30");
    expect(container.querySelector<HTMLInputElement>('input[type="hidden"]')!.value).toBe("09:30");
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("폼 필드 안에서 라벨·도움말·오류·비활성이 이어진다", async () => {
    const { container } = await render(
      <main>
        <Field label="시작 시각" description="업무 시작 시각입니다." error="시각을 골라 주세요.">
          <TimePicker />
        </Field>
        <Field label="종료 시각" disabled>
          <TimePicker />
        </Field>
      </main>,
    );
    const [first, second] = [...container.querySelectorAll<HTMLElement>(".hkui-field")];
    const trigger = first.querySelector<HTMLButtonElement>(".hkui-time-picker-trigger")!;
    expect(first.querySelector("label")!.htmlFor).toBe(trigger.id);
    expect(trigger.getAttribute("aria-invalid")).toBe("true");
    const describedBy = trigger.getAttribute("aria-describedby")!.split(" ");
    expect(describedBy).toContain(first.querySelector(".hkui-field-description")!.id);
    expect(describedBy).toContain(first.querySelector(".hkui-field-error")!.id);
    expect(second.querySelector<HTMLButtonElement>(".hkui-time-picker-trigger")!.disabled).toBe(
      true,
    );
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("필수 상태는 button 트리거에 aria-required 대신 라벨 숨김 텍스트로 알리고 warning·valid 우선순위를 지킨다", async () => {
    const { container } = await render(
      <main>
        <Field label="시작 시각" required warning warningMessage="업무 시간 외입니다.">
          <TimePicker />
        </Field>
        <Field label="종료 시각" valid successMessage="예약할 수 있습니다.">
          <TimePicker />
        </Field>
        <Field label="점검 시각" error="범위를 벗어났습니다." warning valid>
          <TimePicker />
        </Field>
      </main>,
    );
    const [reqWarn, ok, err] = [...container.querySelectorAll<HTMLElement>(".hkui-field")];
    const reqTrigger = reqWarn.querySelector<HTMLButtonElement>(".hkui-time-picker-trigger")!;
    const reqRoot = reqWarn.querySelector<HTMLElement>(".hkui-time-picker")!;
    expect(reqTrigger.hasAttribute("aria-required")).toBe(false);
    expect(reqRoot.hasAttribute("data-required")).toBe(true);
    expect(reqWarn.querySelector(".hkui-field-sr-only")?.textContent?.trim()).toBe("(필수)");
    expect(reqTrigger.hasAttribute("data-warning")).toBe(true);
    expect(reqRoot.hasAttribute("data-warning")).toBe(true);

    const okTrigger = ok.querySelector<HTMLButtonElement>(".hkui-time-picker-trigger")!;
    expect(okTrigger.hasAttribute("data-valid")).toBe(true);

    const errTrigger = err.querySelector<HTMLButtonElement>(".hkui-time-picker-trigger")!;
    expect(errTrigger.getAttribute("aria-invalid")).toBe("true");
    expect(errTrigger.hasAttribute("data-warning")).toBe(false);
    expect(errTrigger.hasAttribute("data-valid")).toBe(false);
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("기본 시계 아이콘을 그리고 전역 아이콘 설정과 icon 속성을 따른다", async () => {
    const { container } = await render(<TimePicker label="회의 시간" defaultValue="09:30" />);
    const icon = container.querySelector<HTMLElement>(".hkui-time-picker-icon")!;
    expect(icon.querySelector("svg")).not.toBeNull();
    configureIcons({ clock: '<svg viewBox="0 0 24 24" class="custom-clock"></svg>' });
    await vi.waitFor(() =>
      expect(container.querySelector(".hkui-time-picker-icon svg.custom-clock")).not.toBeNull(),
    );
    resetIcons();
    await vi.waitFor(() => expect(container.querySelector(".custom-clock")).toBeNull());

    const custom = await render(
      <TimePicker label="종료" icon={<svg className="my-clock" viewBox="0 0 24 24" />} />,
    );
    expect(custom.container.querySelector(".hkui-time-picker-icon svg.my-clock")).not.toBeNull();
  });

  it("presentation='sheet'는 가림막·시트 속성으로 열고 바깥(가림막) 누르기로 닫힌다", async () => {
    const { container } = await render(
      <main>
        <TimePicker label="알림 시각" defaultValue="09:30" presentation="sheet" />
      </main>,
    );
    const { trigger, popup } = parts(container);
    const positioner = container.querySelector<HTMLElement>(".hkui-time-picker-positioner")!;
    expect(positioner.hasAttribute("data-sheet")).toBe(true);
    expect(positioner.hasAttribute("data-open")).toBe(false);

    await userEvent.click(trigger());
    await settle();
    expect(positioner.hasAttribute("data-open")).toBe(true);
    expect(positioner.hasAttribute("data-hkui-sheet-open")).toBe(true);
    expect(popup()!.hidden).toBe(false);
    expect((await axe.run(container)).violations).toEqual([]);

    positioner.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    positioner.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await settle();
    expect(positioner.hasAttribute("data-open")).toBe(false);
    expect(popup()!.hidden).toBe(true);
  });

  it("시트 안에서 스크롤 가능한 시간 목록을 터치로 끌 때는 시트가 내려가지 않고 헤더를 끌 때만 내려간다", async () => {
    const { container } = await render(
      <main>
        <TimePicker label="알림 시각" hourCycle="24" defaultValue="00:00" presentation="sheet" />
      </main>,
    );
    await userEvent.click(parts(container).trigger());
    await settle();
    const popupEl = parts(container).popup()!;
    const hourList = container.querySelector<HTMLElement>(
      '.hkui-time-picker-list[data-part="hour"]',
    )!;
    const hourOption = parts(container).option("hour", "0");
    expect(hourList.scrollHeight).toBeGreaterThan(hourList.clientHeight + 1);

    const makeTouch = (target: Element, y: number) =>
      new Touch({ identifier: 1, target, clientX: 100, clientY: y });

    hourOption.dispatchEvent(
      new TouchEvent("touchstart", {
        bubbles: true,
        cancelable: true,
        touches: [makeTouch(hourOption, 200)],
      }),
    );
    const listMove = new TouchEvent("touchmove", {
      bubbles: true,
      cancelable: true,
      touches: [makeTouch(hourOption, 260)],
    });
    hourOption.dispatchEvent(listMove);
    expect(listMove.defaultPrevented).toBe(false);
    expect(popupEl.style.translate).toBe("");
    hourOption.dispatchEvent(
      new TouchEvent("touchend", {
        bubbles: true,
        cancelable: true,
        changedTouches: [makeTouch(hourOption, 260)],
      }),
    );

    const header = container.querySelector<HTMLElement>(".hkui-time-picker-header") ?? popupEl;
    header.dispatchEvent(
      new TouchEvent("touchstart", {
        bubbles: true,
        cancelable: true,
        touches: [makeTouch(header, 100)],
      }),
    );
    const headerMove = new TouchEvent("touchmove", {
      bubbles: true,
      cancelable: true,
      touches: [makeTouch(header, 150)],
    });
    header.dispatchEvent(headerMove);
    expect(headerMove.defaultPrevented).toBe(true);
    expect(popupEl.style.translate).toBe("0px 50px");
    header.dispatchEvent(
      new TouchEvent("touchend", {
        bubbles: true,
        cancelable: true,
        changedTouches: [makeTouch(header, 150)],
      }),
    );
  });
});
