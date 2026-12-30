import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Field } from "../field/field";
import { ModalDialog } from "../modal-dialog/modal-dialog";
import { formatter, parseIso, toIso, today } from "@haekii-studio/ui/core/date";
import { configureIcons, resetIcons } from "@haekii-studio/ui/core/icons";
import { DatePicker } from "./date-picker";

const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

// 보이는 날짜 글자는 브라우저의 Intl 데이터가 정한다. 같은 형식으로 만들어 비교한다.
const shown = (iso: string) => formatter("ko-KR").value(parseIso(iso)!);

const parts = (container: HTMLElement) => ({
  trigger: () => container.querySelector<HTMLButtonElement>(".hkui-date-picker-trigger")!,
  value: () => container.querySelector<HTMLElement>(".hkui-date-picker-value")!,
  popup: () => container.querySelector<HTMLElement>(".hkui-date-picker-popup"),
  title: () => container.querySelector<HTMLElement>(".hkui-date-picker-title")!,
  day: (iso: string) =>
    container.querySelector<HTMLButtonElement>(`.hkui-date-picker-day[data-date="${iso}"]`)!,
  focusedDate: () => (document.activeElement as HTMLElement | null)?.dataset.date,
});

describe("DatePicker", () => {
  it("디자인 시스템 마크업으로 고른 날짜를 보이고 팝업 연결을 갖는다", async () => {
    const { container } = await render(
      <DatePicker
        label="마감일"
        defaultValue="2026-06-15"
        size="s"
        variant="filled"
        depth="raised"
      />,
    );
    const { trigger, value } = parts(container);
    const root = container.querySelector<HTMLElement>(".hkui-date-picker")!;
    expect(root.dataset.size).toBe("s");
    expect(root.dataset.variant).toBe("filled");
    expect(root.dataset.depth).toBe("raised");
    expect(value().textContent).toBe(shown("2026-06-15"));
    expect(trigger().getAttribute("aria-label")).toBe(`마감일, ${shown("2026-06-15")}`);
    expect(trigger().getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
  });

  it("값이 없으면 플레이스홀더를 흐리게 보인다", async () => {
    const { container } = await render(<DatePicker label="마감일" placeholder="고르세요" />);
    expect(parts(container).value().textContent).toBe("고르세요");
    expect(parts(container).value().hasAttribute("data-placeholder")).toBe(true);
  });

  it("누르면 팝업이 열려 고른 날짜에 초점이 가고, 날짜를 누르면 값을 알리고 닫는다", async () => {
    const onValueChange = vi.fn();
    const { container } = await render(
      <main>
        <DatePicker
          label="마감일"
          defaultValue="2026-06-15"
          material="frost"
          onValueChange={onValueChange}
        />
      </main>,
    );
    const { trigger, popup, title, day, focusedDate } = parts(container);
    await userEvent.click(trigger());
    await settle();
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    expect(popup()?.getAttribute("role")).toBe("dialog");
    expect(popup()?.dataset.material).toBe("frost");
    // 부분 영역 테마와 크기 변수를 물려받도록 뿌리 요소 안에 그린다.
    expect(popup()?.closest(".hkui-date-picker")).not.toBeNull();
    expect(title().textContent).toBe("2026년 6월");
    expect(focusedDate()).toBe("2026-06-15");
    expect(day("2026-06-15").parentElement!.getAttribute("aria-selected")).toBe("true");
    expect((await axe.run(container)).violations).toEqual([]);

    await userEvent.click(day("2026-06-20"));
    await settle();
    expect(onValueChange).toHaveBeenCalledWith("2026-06-20");
    expect(popup()!.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger());
    expect(parts(container).value().textContent).toBe(shown("2026-06-20"));
  });

  it("값이 없으면 오늘에 초점이 가고 오늘을 aria-current로 알린다", async () => {
    const { container } = await render(<DatePicker label="마감일" />);
    await userEvent.click(parts(container).trigger());
    await settle();
    const now = toIso(today());
    expect(parts(container).focusedDate()).toBe(now);
    expect(parts(container).day(now).getAttribute("aria-current")).toBe("date");
  });

  it("방향키·Home·End·PageUp·PageDown으로 초점을 옮기고 Enter로 고른다", async () => {
    const onValueChange = vi.fn();
    const { container } = await render(
      <DatePicker label="마감일" defaultValue="2026-06-15" onValueChange={onValueChange} />,
    );
    const { trigger, title, focusedDate } = parts(container);
    trigger().focus();
    await userEvent.keyboard("{ArrowDown}");
    await settle();
    expect(focusedDate()).toBe("2026-06-15");
    const press = async (keys: string, expected: string) => {
      await userEvent.keyboard(keys);
      await settle();
      expect(focusedDate()).toBe(expected);
    };
    await press("{ArrowRight}", "2026-06-16");
    await press("{ArrowLeft}{ArrowLeft}", "2026-06-14");
    await press("{ArrowDown}", "2026-06-21");
    await press("{ArrowUp}", "2026-06-14");
    await press("{End}", "2026-06-20");
    await press("{Home}", "2026-06-14");
    await press("{PageDown}", "2026-07-14");
    expect(title().textContent).toBe("2026년 7월");
    await press("{PageUp}{PageUp}", "2026-05-14");
    await press("{Shift>}{PageUp}{/Shift}", "2025-05-14");
    await userEvent.keyboard("{Enter}");
    await settle();
    expect(onValueChange).toHaveBeenCalledWith("2025-05-14");
    expect(document.activeElement).toBe(trigger());
  });

  it("Esc는 고르지 않고 닫아 여는 칸으로 초점을 돌린다", async () => {
    const onValueChange = vi.fn();
    const { container } = await render(
      <DatePicker label="마감일" defaultValue="2026-06-15" onValueChange={onValueChange} />,
    );
    await userEvent.click(parts(container).trigger());
    await settle();
    await userEvent.keyboard("{ArrowRight}{Escape}");
    await settle();
    expect(parts(container).popup()!.hidden).toBe(true);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(parts(container).trigger());
  });

  it("바깥을 누르면 닫힌다", async () => {
    const { container } = await render(
      <div>
        <button type="button">바깥</button>
        <DatePicker label="마감일" presentation="popover" />
      </div>,
    );
    await userEvent.click(parts(container).trigger());
    await settle();
    expect(parts(container).popup()!.hidden).toBe(false);
    await userEvent.click(container.querySelector("div > button")!);
    await settle();
    expect(parts(container).popup()!.hidden).toBe(true);
  });

  it("min·max 밖의 날짜는 막고, 키보드 초점도 범위 안에 둔다", async () => {
    const onValueChange = vi.fn();
    const { container } = await render(
      <DatePicker
        label="회의 날짜"
        defaultValue="2026-06-15"
        min="2026-06-10"
        max="2026-06-20"
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(parts(container).trigger());
    await settle();
    const { day, focusedDate } = parts(container);
    expect(day("2026-06-09").disabled).toBe(true);
    expect(day("2026-06-21").disabled).toBe(true);
    expect(container.querySelector<HTMLButtonElement>('[data-direction="prev"]')!.disabled).toBe(
      true,
    );
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await settle();
    expect(focusedDate()).toBe("2026-06-20");
    await userEvent.keyboard("{PageUp}");
    await settle();
    expect(focusedDate()).toBe("2026-06-10");
    day("2026-06-21").click();
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("인라인 달력은 여는 칸 없이 바로 그리고, 제어 값으로 쓸 수 있다", async () => {
    function Inline() {
      const [value, setValue] = useState("2026-06-15");
      return (
        <main>
          <DatePicker
            label="회의 날짜"
            inline
            depth="raised"
            value={value}
            onValueChange={setValue}
            name="day"
          />
          <output>{value}</output>
        </main>
      );
    }
    const { container } = await render(<Inline />);
    const root = container.querySelector<HTMLElement>(".hkui-date-picker")!;
    expect(root.hasAttribute("data-inline")).toBe(true);
    expect(root.dataset.depth).toBe("raised");
    expect(container.querySelector(".hkui-date-picker-trigger")).toBeNull();
    expect(container.querySelector(".hkui-date-picker-calendar")!.getAttribute("aria-label")).toBe(
      "회의 날짜",
    );
    await userEvent.click(parts(container).day("2026-06-18"));
    expect(container.querySelector("output")!.textContent).toBe("2026-06-18");
    expect(container.querySelector<HTMLInputElement>('input[type="hidden"]')!.value).toBe(
      "2026-06-18",
    );
    await userEvent.click(parts(container).day("2026-07-01"));
    await settle();
    expect(parts(container).title().textContent).toBe("2026년 7월");
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("폼 필드 안에서 라벨·도움말·오류·비활성이 이어진다", async () => {
    const { container } = await render(
      <main>
        <Field label="마감일" description="이 날까지 검토합니다." error="마감일을 골라 주세요.">
          <DatePicker />
        </Field>
        <Field label="시작일" disabled>
          <DatePicker />
        </Field>
      </main>,
    );
    const [first, second] = [...container.querySelectorAll<HTMLElement>(".hkui-field")];
    const trigger = first.querySelector<HTMLButtonElement>(".hkui-date-picker-trigger")!;
    const label = first.querySelector("label")!;
    expect(label.htmlFor).toBe(trigger.id);
    expect(trigger.getAttribute("aria-invalid")).toBe("true");
    const describedBy = trigger.getAttribute("aria-describedby")!.split(" ");
    expect(describedBy).toContain(first.querySelector(".hkui-field-description")!.id);
    expect(describedBy).toContain(first.querySelector(".hkui-field-error")!.id);
    expect(second.querySelector<HTMLButtonElement>(".hkui-date-picker-trigger")!.disabled).toBe(
      true,
    );
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("필수 상태는 button 트리거에 aria-required 대신 라벨 숨김 텍스트로 알리고 warning·valid 우선순위를 지킨다", async () => {
    const { container } = await render(
      <main>
        <Field label="마감일" required warning warningMessage="주말입니다.">
          <DatePicker />
        </Field>
        <Field label="시작일" valid successMessage="사용할 수 있는 날짜입니다.">
          <DatePicker />
        </Field>
        <Field label="검토일" error="날짜가 지났습니다." warning valid>
          <DatePicker />
        </Field>
      </main>,
    );
    const [reqWarn, ok, err] = [...container.querySelectorAll<HTMLElement>(".hkui-field")];
    const reqTrigger = reqWarn.querySelector<HTMLButtonElement>(".hkui-date-picker-trigger")!;
    const reqRoot = reqWarn.querySelector<HTMLElement>(".hkui-date-picker")!;
    expect(reqTrigger.hasAttribute("aria-required")).toBe(false);
    expect(reqRoot.hasAttribute("data-required")).toBe(true);
    expect(reqWarn.querySelector(".hkui-field-sr-only")?.textContent?.trim()).toBe("(필수)");
    expect(reqTrigger.hasAttribute("data-warning")).toBe(true);
    expect(reqRoot.hasAttribute("data-warning")).toBe(true);
    expect(reqTrigger.getAttribute("aria-describedby")).toContain(
      reqWarn.querySelector(".hkui-field-warning")!.id,
    );

    const okTrigger = ok.querySelector<HTMLButtonElement>(".hkui-date-picker-trigger")!;
    expect(okTrigger.hasAttribute("data-valid")).toBe(true);
    expect(okTrigger.getAttribute("aria-describedby")).toContain(
      ok.querySelector(".hkui-field-success")!.id,
    );

    const errTrigger = err.querySelector<HTMLButtonElement>(".hkui-date-picker-trigger")!;
    expect(errTrigger.getAttribute("aria-invalid")).toBe("true");
    expect(errTrigger.hasAttribute("data-warning")).toBe(false);
    expect(errTrigger.hasAttribute("data-valid")).toBe(false);
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("오류 상태는 여는 칸에 aria-invalid를 주고, 비활성은 열리지 않는다", async () => {
    const { container } = await render(
      <div>
        <DatePicker label="마감일" invalid />
        <DatePicker label="시작일" disabled />
      </div>,
    );
    const [invalid, disabled] = [
      ...container.querySelectorAll<HTMLButtonElement>(".hkui-date-picker-trigger"),
    ];
    expect(invalid.getAttribute("aria-invalid")).toBe("true");
    expect(disabled.disabled).toBe(true);
    await userEvent.click(disabled, { force: true });
    await settle();
    expect(container.querySelector<HTMLElement>(".hkui-date-picker-popup")!.hidden).toBe(true);
  });

  it("기본 달력·꺾쇠 아이콘을 그리고 전역 아이콘 설정을 따른다", async () => {
    const { container } = await render(<DatePicker label="마감일" value="2026-06-15" />);
    const icon = container.querySelector<HTMLElement>(".hkui-date-picker-icon")!;
    expect(icon.localName).toBe("span");
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.querySelector("svg")).not.toBeNull();
    await userEvent.click(parts(container).trigger());
    await settle();
    const [previous] = container.querySelectorAll<HTMLElement>(".hkui-date-picker-nav");
    expect(previous.querySelector("svg[data-flip-rtl]")).not.toBeNull();
    expect(getComputedStyle(previous, "::before").content).toBe("none");
    configureIcons({ calendar: '<svg viewBox="0 0 24 24" class="custom-calendar"></svg>' });
    await vi.waitFor(() =>
      expect(container.querySelector(".hkui-date-picker-icon svg.custom-calendar")).not.toBeNull(),
    );
    resetIcons();
    await vi.waitFor(() => expect(container.querySelector(".custom-calendar")).toBeNull());
  });

  it("icon을 주면 기본 달력 아이콘 대신 그것을 쓴다", async () => {
    const { container } = await render(
      <DatePicker label="마감일" icon={<svg className="my-icon" viewBox="0 0 24 24" />} />,
    );
    const icon = container.querySelector<HTMLElement>(".hkui-date-picker-icon")!;
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.querySelectorAll("svg")).toHaveLength(1);
    expect(icon.querySelector("svg.my-icon")).not.toBeNull();
  });

  it("제목을 눌러 월·연도 보기를 오가며 과거 연도를 빠르게 고른다", async () => {
    const onValueChange = vi.fn();
    const { container } = await render(
      <main>
        <DatePicker label="생일" defaultValue="2026-06-15" onValueChange={onValueChange} />
      </main>,
    );
    const { trigger, popup, title, day } = parts(container);
    await userEvent.click(trigger());
    await settle();
    expect(title().textContent).toBe("2026년 6월");

    // 날짜 -> 월 보기
    await userEvent.click(title());
    await settle();
    expect(title().textContent).toBe("2026년");
    expect((await axe.run(container)).violations).toEqual([]);

    // 월 -> 연도 보기
    await userEvent.click(title());
    await settle();
    expect(title().textContent).toBe("2016년 – 2027년");
    expect((await axe.run(container)).violations).toEqual([]);

    // 이전 12년(2004 ~ 2015)으로 이동해 2010년 -> 3월 -> 12일 선택
    await userEvent.click(container.querySelector<HTMLButtonElement>('[data-direction="prev"]')!);
    await settle();
    expect(title().textContent).toBe("2004년 – 2015년");
    await userEvent.click(
      container.querySelector<HTMLButtonElement>('.hkui-date-picker-period[data-year="2010"]')!,
    );
    await settle();
    expect(title().textContent).toBe("2010년");
    await userEvent.click(
      container.querySelector<HTMLButtonElement>('.hkui-date-picker-period[data-month="3"]')!,
    );
    await settle();
    expect(title().textContent).toBe("2010년 3월");
    await userEvent.click(day("2010-03-12"));
    await settle();
    expect(onValueChange).toHaveBeenCalledWith("2010-03-12");
    expect(popup()!.hidden).toBe(true);
  });

  it("월·연도 보기에서 Esc는 팝업을 닫지 않고 한 단계씩 돌아가고 min·max 밖은 막는다", async () => {
    const { container } = await render(
      <DatePicker label="일정" defaultValue="2026-06-15" min="2026-03-10" max="2026-09-20" />,
    );
    const { trigger, popup, title } = parts(container);
    await userEvent.click(trigger());
    await settle();
    await userEvent.click(title());
    await settle();
    expect(
      container.querySelector<HTMLButtonElement>('.hkui-date-picker-period[data-month="2"]')!
        .disabled,
    ).toBe(true);
    expect(
      container.querySelector<HTMLButtonElement>('.hkui-date-picker-period[data-month="10"]')!
        .disabled,
    ).toBe(true);
    await userEvent.click(title());
    await settle();
    expect(
      container.querySelector<HTMLButtonElement>('.hkui-date-picker-period[data-year="2025"]')!
        .disabled,
    ).toBe(true);

    // year -> month
    await userEvent.keyboard("{Escape}");
    await settle();
    expect(popup()!.hidden).toBe(false);
    expect(title().textContent).toBe("2026년");

    // month -> day
    await userEvent.keyboard("{Escape}");
    await settle();
    expect(popup()!.hidden).toBe(false);
    expect(title().textContent).toBe("2026년 6월");

    // day -> close
    await userEvent.keyboard("{Escape}");
    await settle();
    expect(popup()!.hidden).toBe(true);
  });

  it("overflow: hidden인 열린 ModalDialog 안에서 팝업이 Top-Layer로 잘리지 않고 클릭 가능하다", async () => {
    const onValueChange = vi.fn();
    const { container } = await render(
      <ModalDialog
        id="clipped-host"
        size="s"
        label="좁은 모달"
        style={{ height: 140, overflow: "hidden" }}
      >
        <DatePicker
          label="반복 종료일"
          defaultValue="2026-12-15"
          presentation="popover"
          onValueChange={onValueChange}
        />
      </ModalDialog>,
    );
    const dialog = container.querySelector("dialog")!;
    dialog.showModal();
    await settle();
    await userEvent.click(parts(container).trigger());
    await settle();

    const positioner = container.querySelector<HTMLElement>(".hkui-date-picker-positioner")!;
    const popupEl = parts(container).popup()!;
    const day31 = parts(container).day("2026-12-31");
    expect(positioner.matches(":popover-open")).toBe(true);
    expect(popupEl.getBoundingClientRect().bottom).toBeGreaterThan(
      dialog.getBoundingClientRect().bottom,
    );
    const r = day31.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    expect(day31.contains(hit)).toBe(true);

    await userEvent.click(day31);
    await settle();
    expect(onValueChange).toHaveBeenCalledWith("2026-12-31");
    dialog.close();
  });

  it("presentation='sheet'는 가림막·시트 속성으로 열고 바깥(가림막) 누르기로 닫힌다", async () => {
    const { container } = await render(
      <main>
        <DatePicker label="마감일" defaultValue="2026-06-15" presentation="sheet" />
      </main>,
    );
    const { trigger, popup } = parts(container);
    const positioner = container.querySelector<HTMLElement>(".hkui-date-picker-positioner")!;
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
});
