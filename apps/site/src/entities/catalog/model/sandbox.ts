// 샌드박스: 옵션을 조합해 무대에 견본을 그리는 컴포넌트 문서의 첫 절.
// 조작판·장면은 데이터로 두고, 무대는 구현마다 iframe 하나가 같은 견본 목록(StageItem)을 받아 그린다.
// 이 파일은 사이트와 Angular 견본 앱이 함께 읽으므로 브라우저·Node 어디서나 도는 순수 코드만 둔다.

import type { ContractAttribute } from "@haekii-studio/ui/contract";

type Value = string | boolean;
export type Values = Record<string, Value>;

/**
 * 조작 하나. prop은 이름표 옆 괄호에 보일 속성 이름(React·Angular 표기)이고,
 * 속성이 아닌 내용(글자·아이콘)이면 비운다. 켜고 끄는 조작은 group으로 묶어 보인다.
 */
export type Control =
  | {
      kind: "enum";
      name: string;
      label: string;
      prop?: string;
      options: { value: string; label: string }[];
      default: string;
    }
  | { kind: "flag"; name: string; label: string; prop?: string; group: string }
  | { kind: "text"; name: string; label: string; prop?: string; default: string };

/** 미리 맞춘 쓰임 장면. 고르면 기본값 위에 values를 덮고, spread 축을 펼친다(null이면 하나만). */
interface Scene {
  id: string;
  label: string;
  spread: string | null;
  values: Values;
}

export interface SandboxSpec {
  slug: string;
  controls: Control[];
  scenes: Scene[];
  /** 무대 최소 높이. 펼친 목록처럼 견본 밖으로 떠오르는 면이 무대(iframe)에 잘리지 않을 만큼 둔다. */
  stageMinHeight?: string;
  /** 견본을 무대 위쪽에 둔다. 아래로 펼치는 목록이 있는 컴포넌트가 아래 공간을 넉넉히 쓰게 한다. */
  stageAlign?: "start";
  /** 견본을 한 열로 두고 열 폭을 채운다. 담는 칸 폭을 채우는 폼 컨트롤을 실제 폼 칸처럼 보인다. */
  stageWidth?: "fill";
}

/** 무대에 놓을 견본 하나. caption은 펼친 축의 값 이름(text)과 값(code)이다. */
export interface StageItem {
  caption?: { text: string; code: string };
  values: Values;
}

/**
 * 한 장면의 견본 사이에 긋는 구분선(.hkui-divider). horizontal은 견본을 한 열로 쌓고 사이에 가로선을,
 * vertical은 견본을 나란히 두고 사이에 세로선을 긋는다. 배치·방향처럼 견본끼리 비교하는 장면에 쓴다.
 */
export type StageDivided = "horizontal" | "vertical";

/**
 * 부모 문서와 무대 iframe이 주고받는 메시지. 같은 출처끼리만 받는다.
 * scene은 단일 샌드박스의 장면 id다. 무대가 그 장면을 다 그리면 hkui:rendered로 같은 id를 돌려준다.
 */
export type StageMessage =
  | {
      type: "hkui:stage";
      component: string;
      items: StageItem[];
      scene?: string;
      divided?: StageDivided;
    }
  | { type: "hkui:ready" }
  | { type: "hkui:rendered"; scene?: string }
  | { type: "hkui:height"; height: number };

/**
 * 디자인 시스템 계약(CSS 머리말)의 속성을 조작으로 바꾼다. 값 목록·기본값은 계약을 그대로 쓰고,
 * 화면에 붙일 한국어 이름만 labels로 받는다. 계약에 이름이 없는 속성이 생기면 빌드가 멈춘다.
 */
export function contractControls(
  attributes: Record<string, ContractAttribute>,
  labels: Record<string, { label: string; values?: Record<string, string>; group?: string }>,
): Control[] {
  return Object.entries(attributes).map(([name, attribute]) => {
    const label = labels[name];
    if (!label) throw new Error(`샌드박스 이름표가 없는 계약 속성입니다: ${name}`);
    if (attribute.kind === "flag")
      return { kind: "flag", name, label: label.label, prop: name, group: label.group ?? "모양" };
    const options = attribute.values.map((value) => {
      const text = label.values?.[value];
      if (!text) throw new Error(`샌드박스 이름표가 없는 값입니다: ${name}=${value}`);
      return { value, label: text };
    });
    // 기본값이 없는 속성(생략하면 테마를 따름)은 빈 값을 "테마 기본"으로 두어 평소에는 속성을 붙이지 않는다.
    if (attribute.default === null)
      return {
        kind: "enum",
        name,
        label: label.label,
        prop: name,
        default: "",
        options: [{ value: "", label: "테마 기본" }, ...options],
      };
    return {
      kind: "enum",
      name,
      label: label.label,
      prop: name,
      default: attribute.default,
      options,
    };
  });
}

export function defaultValues(spec: SandboxSpec): Values {
  return Object.fromEntries(
    spec.controls.map((control) => [
      control.name,
      control.kind === "flag" ? false : control.default,
    ]),
  );
}

/** 지금 값과 펼칠 축으로 무대 견본 목록을 만든다. 펼친 축은 그 축의 모든 값을 나란히 놓는다. */
export function stageItems(spec: SandboxSpec, values: Values, spread: string | null): StageItem[] {
  const axis = spec.controls.find((control) => control.kind === "enum" && control.name === spread);
  if (!axis || axis.kind !== "enum") return [{ values }];
  // 빈 값(테마 기본)은 펼칠 값이 아니다.
  return axis.options
    .filter((option) => option.value !== "")
    .map((option) => ({
      caption: { text: option.label, code: option.value },
      values: { ...values, [axis.name]: option.value },
    }));
}
