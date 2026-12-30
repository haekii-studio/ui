import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Checkbox } from "./checkbox";
import { RadioGroup } from "../radio-group/radio-group";
import { Switch } from "../switch/switch";

describe("Checkbox", () => {
  it("진짜 체크박스에 클래스와 data 속성을 달고, 일부만 켬을 반영한다", async () => {
    const { container } = await render(
      <label>
        <Checkbox size="s" depth="raised" indeterminate invalid /> 알림 받기
      </label>,
    );
    const input = container.querySelector("input")!;
    expect(input.className).toBe("hkui-checkbox");
    expect(input.dataset.size).toBe("s");
    expect(input.dataset.depth).toBe("raised");
    expect(input.indeterminate).toBe(true);
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });

  it("글자를 눌러 켜고, 접근성 규칙을 어기지 않는다", async () => {
    const onChange = vi.fn();
    const { container } = await render(
      <label>
        <Checkbox onChange={onChange} /> 알림 받기
      </label>,
    );
    await userEvent.click(container.querySelector("label")!);
    expect(container.querySelector("input")!.checked).toBe(true);
    expect(onChange).toHaveBeenCalled();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});

describe("Switch", () => {
  it("진짜 체크박스를 스위치 역할과 모양으로 그리고 Space로 켠다", async () => {
    const { container } = await render(
      <label>
        <Switch size="s" depth="raised" /> 알림
      </label>,
    );
    const input = container.querySelector("input")!;
    expect(input.className).toBe("hkui-switch");
    expect(input.dataset.depth).toBe("raised");
    expect(input.getAttribute("role")).toBe("switch");
    input.focus();
    await userEvent.keyboard(" ");
    expect(input.checked).toBe(true);
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("void input이라 children을 넘기면 타입 검사에서 차단된다", () => {
    const typeCheckOnly = () => (
      <>
        {/* @ts-expect-error Checkbox는 네이티브 input이라 children을 받지 않는다 */}
        <Checkbox>라벨</Checkbox>
        {/* @ts-expect-error Switch는 네이티브 input이라 children을 받지 않는다 */}
        <Switch>라벨</Switch>
      </>
    );
    expect(typeof typeCheckOnly).toBe("function");
  });
});

describe("RadioGroup", () => {
  const OPTIONS = [
    { value: "private", label: "나만" },
    { value: "team", label: "팀" },
    { value: "all", label: "전체", disabled: true },
  ];

  it("라디오 묶음을 그리고, 고르면 값을 알린다", async () => {
    const onValueChange = vi.fn();
    const { container } = await render(
      <RadioGroup
        options={OPTIONS}
        label="공개 범위"
        defaultValue="team"
        size="s"
        orientation="horizontal"
        depth="raised"
        onValueChange={onValueChange}
      />,
    );
    const group = container.querySelector<HTMLElement>(".hkui-radio-group")!;
    expect(group.getAttribute("role")).toBe("radiogroup");
    expect(group.dataset.orientation).toBe("horizontal");
    expect(group.dataset.depth).toBe("raised");
    const radios = [...container.querySelectorAll<HTMLInputElement>("input")];
    expect(radios.map((radio) => radio.checked)).toEqual([false, true, false]);
    await userEvent.click(container.querySelectorAll("label")[0]);
    expect(onValueChange).toHaveBeenCalledWith("private");
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("invalid·required·warning·valid 속성을 반영한다", async () => {
    const { container } = await render(
      <RadioGroup options={OPTIONS} label="공개 범위" invalid required />,
    );
    const group = container.querySelector<HTMLElement>(".hkui-radio-group")!;
    expect(group.getAttribute("aria-invalid")).toBe("true");
    expect(group.getAttribute("aria-required")).toBe("true");
    expect(group.hasAttribute("data-invalid")).toBe(true);
    expect(group.hasAttribute("data-required")).toBe(true);
    expect(group.querySelector<HTMLInputElement>("input[type='radio']")!.required).toBe(true);
  });
});
