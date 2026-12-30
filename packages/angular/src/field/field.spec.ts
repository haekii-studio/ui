import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import axe from "axe-core";
import { HkuiChatComposer } from "../chat-composer/chat-composer";
import { HkuiCheckbox } from "../checkbox/checkbox";
import { HkuiCombobox } from "../combobox/combobox";
import { HkuiDatePicker } from "../date-picker/date-picker";
import { HkuiRadioGroup } from "../radio-group/radio-group";
import { HkuiSelect } from "../select/select";
import { HkuiSwitch } from "../switch/switch";
import { HkuiTextField } from "../text-field/text-field";
import { HkuiTextarea } from "../textarea/textarea";
import { HkuiTimePicker } from "../time-picker/time-picker";
import { HkuiField, HkuiFieldGroup } from "./field";

@Component({
  imports: [HkuiField, HkuiFieldGroup, HkuiSelect, HkuiTextField, HkuiTextarea],
  template: `<main>
    <div hkuiFieldGroup>
      <div
        hkuiField
        label="프로젝트 이름"
        description="팀원에게 보이는 이름입니다."
        required
        [error]="error()"
      >
        <input hkuiTextField name="name" />
      </div>
      <div hkuiField label="설명" orientation="horizontal" disabled>
        <textarea hkuiTextarea name="summary" aria-describedby="hint"></textarea>
      </div>
      <div hkuiField label="공개 범위" htmlFor="visibility">
        <select hkuiSelect name="visibility">
          <option>팀 전체</option>
        </select>
      </div>
    </div>
    <p id="hint">목표와 범위</p>
  </main>`,
})
class Host {
  readonly error = signal<string | undefined>(undefined);
}

@Component({
  imports: [HkuiField, HkuiDatePicker],
  template: `<main>
    <div
      hkuiField
      label="마감일"
      description="팀 일정에 함께 보입니다."
      required
      [error]="error()"
      [disabled]="disabled()"
    >
      <div hkuiDatePicker name="due" [(value)]="due"></div>
    </div>
  </main>`,
})
class DateHost {
  readonly error = signal<string | undefined>(undefined);
  readonly disabled = signal(false);
  readonly due = signal<string | undefined>("2026-06-12");
}

const render = async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const element = fixture.nativeElement as HTMLElement;
  const fields = [...element.querySelectorAll<HTMLElement>(".hkui-field")];
  return { fixture, element, fields };
};

describe("HkuiField", () => {
  it("라벨·입력 칸·도움말을 한 묶음으로 그리고 for·id·aria-describedby·required로 잇는다", async () => {
    const { element, fields } = await render();
    const [name] = fields;
    const label = name.querySelector("label")!;
    const input = name.querySelector("input")!;
    const description = name.querySelector(".hkui-field-description")!;
    expect(element.querySelector(".hkui-field-group")).not.toBeNull();
    expect(label.className).toBe("hkui-field-label");
    expect(input.id).not.toBe("");
    expect(label.htmlFor).toBe(input.id);
    expect(input.getAttribute("aria-describedby")).toBe(description.id);
    expect(input.required).toBe(true);
    expect(name.hasAttribute("data-required")).toBe(true);
    expect(label.querySelector(".hkui-field-required")?.getAttribute("aria-hidden")).toBe("true");

    label.click();
    expect(document.activeElement).toBe(input);
    expect((await axe.run(element)).violations).toEqual([]);
  });

  it("오류 문구를 주면 오류 상태가 되고, 거두면 되돌린다", async () => {
    const { fixture, element, fields } = await render();
    const [name] = fields;
    const input = name.querySelector("input")!;
    fixture.componentInstance.error.set("프로젝트 이름을 입력해 주세요.");
    await fixture.whenStable();
    const error = name.querySelector(".hkui-field-error")!;
    const description = name.querySelector(".hkui-field-description")!;
    expect(name.hasAttribute("data-invalid")).toBe(true);
    expect(error.getAttribute("role")).toBe("alert");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe(`${description.id} ${error.id}`);
    expect((await axe.run(element)).violations).toEqual([]);

    fixture.componentInstance.error.set(undefined);
    await fixture.whenStable();
    expect(name.querySelector(".hkui-field-error")).toBeNull();
    expect(input.hasAttribute("aria-invalid")).toBe(false);
    expect(input.getAttribute("aria-describedby")).toBe(description.id);
  });

  it("비활성·가로 배치·htmlFor를 텍스트 영역과 셀렉트에 옮기고, 쓰는 쪽 aria-describedby는 남긴다", async () => {
    const { fields } = await render();
    const [, summary, visibility] = fields;
    const textarea = summary.querySelector("textarea")!;
    expect(summary.dataset["orientation"]).toBe("horizontal");
    expect(summary.hasAttribute("data-disabled")).toBe(true);
    expect(textarea.disabled).toBe(true);
    expect(textarea.getAttribute("aria-describedby")).toBe("hint");
    expect(summary.querySelector("label")!.htmlFor).toBe(textarea.id);

    const select = visibility.querySelector("select")!;
    expect(select.id).toBe("visibility");
    expect(visibility.querySelector("label")!.htmlFor).toBe("visibility");
  });

  it("날짜 선택기는 숨은 input이 아니라 여는 버튼에 라벨·도움말·오류·비활성을 잇는다", async () => {
    const fixture = TestBed.createComponent(DateHost);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const field = element.querySelector<HTMLElement>(".hkui-field")!;
    const trigger = field.querySelector<HTMLButtonElement>(".hkui-date-picker-trigger")!;
    const hidden = field.querySelector<HTMLInputElement>('input[type="hidden"]')!;
    const label = field.querySelector("label")!;
    const description = field.querySelector(".hkui-field-description")!;
    expect(trigger.id).not.toBe("");
    expect(label.htmlFor).toBe(trigger.id);
    expect(hidden.id).toBe("");
    expect(hidden.value).toBe("2026-06-12");
    expect(trigger.getAttribute("aria-describedby")).toBe(description.id);
    // 버튼은 aria-required를 받지 못하므로 필수 표시는 라벨의 *와 숨김 "(필수)"로 알린다.
    expect(trigger.hasAttribute("aria-required")).toBe(false);
    expect(field.querySelector(".hkui-field-sr-only")?.textContent?.trim()).toBe("(필수)");
    expect((await axe.run(element)).violations).toEqual([]);

    fixture.componentInstance.error.set("마감일을 골라 주세요.");
    fixture.componentInstance.disabled.set(true);
    await fixture.whenStable();
    const error = field.querySelector(".hkui-field-error")!;
    expect(trigger.getAttribute("aria-invalid")).toBe("true");
    expect(trigger.getAttribute("aria-describedby")).toBe(`${description.id} ${error.id}`);
    expect(trigger.disabled).toBe(true);
    expect((await axe.run(element)).violations).toEqual([]);

    // 날짜 선택기가 다시 그려도 필드가 넘긴 상태와 연결은 그대로다.
    fixture.componentInstance.due.set("2026-06-20");
    await fixture.whenStable();
    expect(trigger.getAttribute("aria-invalid")).toBe("true");
    expect(trigger.disabled).toBe(true);
    expect(label.htmlFor).toBe(trigger.id);

    fixture.componentInstance.error.set(undefined);
    fixture.componentInstance.disabled.set(false);
    await fixture.whenStable();
    expect(trigger.hasAttribute("aria-invalid")).toBe(false);
    expect(trigger.disabled).toBe(false);
  });

  it("size·warning·valid 상태와 모든 폼 컨트롤(Combobox·Checkbox·Switch·RadioGroup·ChatComposer·TimePicker)을 잇는다", async () => {
    @Component({
      imports: [
        HkuiField,
        HkuiCombobox,
        HkuiCheckbox,
        HkuiSwitch,
        HkuiRadioGroup,
        HkuiChatComposer,
        HkuiTimePicker,
      ],
      template: `<main>
        <div
          hkuiField
          label="담당자"
          size="s"
          orientation="horizontal"
          required
          warningMessage="외부 협업자입니다."
        >
          <hkui-combobox [options]="comboOptions" />
        </div>
        <div hkuiField label="약관 동의" required error="동의가 필요합니다.">
          <input type="checkbox" hkuiCheckbox />
        </div>
        <div hkuiField label="실시간 알림" valid successMessage="적용되었습니다.">
          <input type="checkbox" hkuiSwitch />
        </div>
        <div hkuiField label="공개 범위" required error="범위를 고릅니다.">
          <hkui-radio-group [options]="radioOptions" />
        </div>
        <div hkuiField label="메시지" required counter="0 / 500">
          <div hkuiChatComposer></div>
        </div>
        <div hkuiField label="알림 시각" required>
          <div hkuiTimePicker></div>
        </div>
      </main>`,
    })
    class AllControlsHost {
      readonly comboOptions = [{ value: "kim", label: "김하늘" }];
      readonly radioOptions = [
        { value: "team", label: "팀" },
        { value: "all", label: "전체" },
      ];
    }

    const fixture = TestBed.createComponent(AllControlsHost);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const [comboField, checkField, switchField, radioField, composerField, timeField] = [
      ...element.querySelectorAll<HTMLElement>(".hkui-field"),
    ];

    expect(comboField.dataset["size"]).toBe("s");
    expect(comboField.hasAttribute("data-warning")).toBe(true);
    const comboInput = comboField.querySelector<HTMLInputElement>(".hkui-combobox-input")!;
    expect(comboField.querySelector("label")!.htmlFor).toBe(comboInput.id);
    expect(comboInput.required).toBe(true);
    expect(comboField.querySelector(".hkui-combobox")!.hasAttribute("data-warning")).toBe(true);
    expect(comboField.querySelector(".hkui-combobox")!.hasAttribute("data-required")).toBe(true);

    const checkbox = checkField.querySelector<HTMLInputElement>(".hkui-checkbox")!;
    expect(checkbox.required).toBe(true);
    expect(checkbox.getAttribute("aria-invalid")).toBe("true");

    const toggle = switchField.querySelector<HTMLInputElement>(".hkui-switch")!;
    expect(switchField.hasAttribute("data-valid")).toBe(true);
    expect(toggle.hasAttribute("data-valid")).toBe(true);

    const radioGroup = radioField.querySelector<HTMLElement>(".hkui-radio-group")!;
    expect(radioGroup.getAttribute("aria-invalid")).toBe("true");
    expect(radioGroup.getAttribute("aria-required")).toBe("true");
    expect(radioGroup.getAttribute("aria-labelledby")).toBe(radioField.querySelector("label")!.id);
    expect(radioGroup.querySelector<HTMLInputElement>("input[type='radio']")!.required).toBe(true);

    const composerInput = composerField.querySelector<HTMLTextAreaElement>(
      ".hkui-chat-composer-input",
    )!;
    expect(composerInput.required).toBe(true);
    expect(composerField.querySelector(".hkui-field-counter")?.textContent).toBe("0 / 500");

    const timeTrigger = timeField.querySelector<HTMLButtonElement>(".hkui-time-picker-trigger")!;
    expect(timeTrigger.hasAttribute("aria-required")).toBe(false);
    expect(timeField.querySelector(".hkui-field-sr-only")?.textContent?.trim()).toBe("(필수)");
    expect((await axe.run(element)).violations).toEqual([]);
  });
});
