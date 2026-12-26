// 컴포넌트 문서 샌드박스의 장면 목록을 만든다.
// 조작판 정의(SandboxSpec)의 축·기본값·공통 상태를 읽어, 어느 컴포넌트나
// 기본 → 변형(축마다 한 장면) → 상태 → 활용 순서의 일관된 장면으로 펼친다.
import {
  defaultValues,
  stageItems,
  type Control,
  type SandboxSpec,
  type StageDivided,
  type StageItem,
  type Values,
} from "./sandbox";
import { TEXTAREA_TEXT } from "../entries/textarea/sandbox";
import { DATE_PICKER_TEXT } from "../entries/date-picker/sandbox";
import { TIME_PICKER_TEXT } from "../entries/time-picker/sandbox";

export interface ExampleSection {
  id: string;
  title: string;
  description?: string;
  spread: string | null;
  items: StageItem[];
  fill?: boolean;
  materialBackdrop?: boolean;
  minHeight?: string;
  align?: "start";
  /** 견본 사이에 구분선을 긋는다. 없으면 간격만으로 나눈다. */
  divided?: StageDivided;
}

interface PresetEntry {
  label: string;
  code?: string;
  values: Values;
}

const MATERIAL_OPT_IN = new Set([
  "button",
  "card",
  "chat-composer",
  "modal-dialog",
  "alert-dialog",
  "drawer",
]);

/**
 * 폭을 채우는 견본이 커서 두 열에 나란히 두면 구겨지는 컴포넌트. 견본 둘 이상인 장면은 한 열로 쌓고 사이에 가로선을 긋는다.
 * 구분선(divider)은 견본 자체가 선이라 헷갈리므로 넣지 않는다.
 */
const STACK_DIVIDED = new Set([
  "field",
  "tabs",
  "table",
  "empty-state",
  "chat-thread",
  "chat-message",
  "chat-composer",
  "work-log",
]);

/**
 * 장면의 견본 사이 구분선. 폭을 채우는 큰 견본은 쌓아서 가로선으로, 방향 비교(orientation)처럼 나란히 놓는
 * 견본은 세로선으로 나눈다.
 */
const dividedFor = (
  slug: string,
  fill: boolean,
  axis: string | null,
  count: number,
): StageDivided | undefined => {
  if (count < 2) return undefined;
  if (fill) return STACK_DIVIDED.has(slug) ? "horizontal" : undefined;
  return axis === "orientation" ? "vertical" : undefined;
};

const axisPriority = (name: string) => {
  if (name === "variant") return 0;
  if (name === "color") return 1;
  if (name === "size") return 2;
  if (name === "material") return 4;
  return 3;
};

/** 축을 펼쳐 보일 때 차이가 잘 드러나도록 기본값 위에 덮는 값. */
const AXIS_BASE: Partial<Record<string, Record<string, Values>>> = {
  button: { material: { variant: "filled-outlined" } },
  checkbox: { size: { checked: true } },
  switch: { size: { checked: true } },
};

const STATES: Partial<Record<string, PresetEntry[]>> = {
  button: [
    { label: "로딩", code: "loading", values: { loading: true } },
    { label: "비활성", code: "disabled", values: { disabled: true } },
  ],
  "text-field": [
    { label: "값이 있을 때", values: { value: "주간 회의록" } },
    { label: "오류 상태", code: "invalid", values: { invalid: true, value: "회의록!!" } },
    { label: "읽기 전용", code: "readonly", values: { readOnly: true, value: "DOC-2024-031" } },
    { label: "비활성", code: "disabled", values: { disabled: true } },
  ],
  textarea: [
    { label: "값이 있을 때", values: { value: TEXTAREA_TEXT.notes } },
    { label: "오류 상태", code: "invalid", values: { invalid: true, value: TEXTAREA_TEXT.short } },
    {
      label: "읽기 전용",
      code: "readonly",
      values: { readOnly: true, value: TEXTAREA_TEXT.record },
    },
    { label: "비활성", code: "disabled", values: { disabled: true } },
  ],
  field: [
    { label: "필수", code: "required", values: { required: true } },
    { label: "오류 상태", code: "error", values: { invalid: true } },
    { label: "비활성", code: "disabled", values: { disabled: true } },
  ],
  select: [{ label: "비활성", code: "disabled", values: { disabled: true } }],
  combobox: [{ label: "비활성", code: "disabled", values: { disabled: true } }],
  "date-picker": [
    { label: "값이 있을 때", values: { value: DATE_PICKER_TEXT.value } },
    {
      label: "오류 상태",
      code: "invalid",
      values: { invalid: true, value: DATE_PICKER_TEXT.value },
    },
    {
      label: "비활성",
      code: "disabled",
      values: { disabled: true, value: DATE_PICKER_TEXT.value },
    },
  ],
  "time-picker": [
    { label: "값이 있을 때", values: { value: TIME_PICKER_TEXT.value } },
    {
      label: "오류 상태",
      code: "invalid",
      values: { invalid: true, value: TIME_PICKER_TEXT.value },
    },
    {
      label: "비활성",
      code: "disabled",
      values: { disabled: true, value: TIME_PICKER_TEXT.value },
    },
  ],
  checkbox: [
    { label: "선택됨", code: "checked", values: { checked: true } },
    {
      label: "일부 선택",
      code: "indeterminate",
      values: { indeterminate: true, text: "모두 고르기" },
    },
    {
      label: "오류 상태",
      code: "invalid",
      values: { invalid: true, text: "약관에 동의합니다" },
    },
    { label: "비활성", code: "disabled", values: { disabled: true, checked: true } },
  ],
  switch: [
    { label: "켜짐", code: "checked", values: { checked: true } },
    { label: "비활성", code: "disabled", values: { disabled: true, checked: true } },
  ],
  "radio-group": [{ label: "비활성", code: "disabled", values: { disabled: true } }],
  "segmented-control": [{ label: "비활성", code: "disabled", values: { disabled: true } }],
  table: [{ label: "선택된 행", code: "data-selected", values: { selected: true } }],
  tabs: [{ label: "비활성 탭", code: "disabled", values: { disabled: true } }],
  "sidebar-navigation": [
    { label: "접힌 레일", code: "collapsed", values: { collapsed: true } },
    { label: "비활성 항목", code: "aria-disabled", values: { disabled: true } },
  ],
  "chat-thread": [{ label: "빈 대화", code: "empty", values: { empty: true } }],
  "chat-message": [
    { label: "연속 묶음", code: "grouped", values: { sender: "user", grouped: true } },
  ],
  "chat-composer": [
    { label: "응답 생성 중", code: "streaming", values: { streaming: true } },
    { label: "비활성", code: "disabled", values: { disabled: true } },
  ],
  "work-log": [{ label: "접힌 상태", values: { open: false } }],
};

const PATTERNS: Partial<Record<string, PresetEntry[]>> = {
  button: [
    { label: "앞 아이콘", values: { icon: true, text: "새 문서" } },
    { label: "아이콘만", values: { iconOnly: true, variant: "outlined", text: "검색" } },
    {
      label: "화살표 표시",
      code: "with-caret",
      values: { variant: "outlined", withCaret: true, text: "작업" },
    },
    {
      label: "링크로 이동",
      code: "href",
      values: { variant: "outlined", link: true, text: "문서 보기" },
    },
    {
      label: "전체 너비",
      values: { color: "brand", fullWidth: true, size: "l", text: "보내기" },
    },
  ],
  card: [
    { label: "미디어와 푸터", values: { media: true, footer: true } },
    { label: "링크 카드", values: { media: true, link: true } },
  ],
  callout: [{ label: "아이콘 없이", values: { withoutIcon: true } }],
  badge: [
    { label: "앞 아이콘", values: { icon: true, color: "success" } },
    { label: "개수", values: { count: true, color: "danger", variant: "accent" } },
  ],
  divider: [{ label: "가운데 글", values: { label: true } }],
  breadcrumb: [{ label: "긴 경로", values: { long: true } }],
  "sidebar-navigation": [
    { label: "접는 묶음", values: { collapsible: true } },
    { label: "배지", values: { badges: true } },
    { label: "끝 보조 요소", values: { endSlot: true } },
    { label: "하위 메뉴", values: { nested: true } },
    { label: "머리말과 푸터", values: { frame: true } },
    { label: "접힌 레일과 배지", values: { collapsed: true, badges: true } },
  ],
  table: [
    { label: "줄무늬", code: "striped", values: { striped: true } },
    { label: "정렬", values: { sortable: true } },
    { label: "머리 줄 고정", code: "sticky-header", values: { stickyHeader: true } },
    { label: "요약 줄", values: { footer: true } },
  ],
  tabs: [
    { label: "앞 아이콘", values: { icons: true } },
    { label: "끝 배지", values: { badge: true } },
    { label: "보기 전환(패널 없이)", values: { set: "period", variant: "filled" } },
    { label: "세로 목록과 아이콘", values: { orientation: "vertical", icons: true } },
  ],
  field: [
    { label: "텍스트 영역과 함께", values: { control: "textarea" } },
    { label: "셀렉트와 함께", values: { control: "select" } },
    { label: "필드 묶음", values: { group: true } },
    { label: "가로 배치 묶음", values: { group: true, orientation: "horizontal" } },
  ],
  avatar: [
    { label: "사진", values: { photo: true } },
    { label: "사진을 불러오지 못할 때", values: { photo: true, broken: true } },
    { label: "묶음", values: { group: true } },
  ],
  "segmented-control": [
    { label: "기간 선택", values: { set: "period" } },
    { label: "전체 너비", values: { fullWidth: true } },
  ],
  "bottom-sheet": [
    {
      label: "뒤 화면 함께 쓰기",
      code: "non-modal",
      values: { nonModal: true },
    },
    { label: "긴 내용(내부 스크롤)", values: { long: true } },
  ],
  toast: [
    { label: "동작 버튼", values: { action: true } },
    { label: "실패 알림", values: { color: "danger", action: true } },
  ],
  tooltip: [{ label: "긴 설명", values: { text: "프로젝트 이름과 문서 내용에서 찾습니다" } }],
  "empty-state": [
    { label: "글과 아이콘만", values: { art: "none", icon: true, withoutAction: true } },
    { label: "검색 결과 없음 · Bite 3D", values: { kind: "search", art: "3d", crew: "bite" } },
    {
      label: "찾을 수 없음 · Glyph 3D",
      values: { kind: "not-found", art: "3d", crew: "glyph" },
    },
    {
      label: "서버 오류 · Glyph 2D",
      values: { kind: "error", art: "2d", crew: "glyph" },
    },
    {
      label: "모두 완료 · 라인 필드",
      values: { kind: "done", art: "line-field", secondary: true },
    },
  ],
  "date-picker": [
    {
      label: "인라인 달력",
      code: "inline",
      values: { inline: true, value: DATE_PICKER_TEXT.value },
    },
    {
      label: "선택 범위 제한",
      code: "min · max",
      values: { inline: true, limited: true, value: DATE_PICKER_TEXT.value },
    },
  ],
  "time-picker": [
    {
      label: "인라인 패널",
      code: "inline",
      values: { inline: true, value: TIME_PICKER_TEXT.value },
    },
    {
      label: "선택 범위 제한",
      code: "min · max",
      values: { inline: true, limited: true, hourCycle: "24", value: TIME_PICKER_TEXT.value },
    },
  ],
};

const toStageItems = (base: Values, entries: PresetEntry[]): StageItem[] =>
  entries.map((entry) => ({
    caption: { text: entry.label, code: entry.code ?? "" },
    values: { ...base, ...entry.values },
  }));

export function buildExamples(spec: SandboxSpec): ExampleSection[] {
  const base = defaultValues(spec);
  if ("open" in base) base.open = false;

  const shared = {
    fill: spec.stageWidth === "fill",
    minHeight: spec.stageMinHeight,
    align: spec.stageAlign,
  };

  const sections: ExampleSection[] = [
    {
      id: "base",
      title: "기본",
      spread: null,
      items: [{ values: base }],
      ...shared,
    },
  ];

  const axes = spec.controls
    .filter(
      (control): control is Extract<Control, { kind: "enum" }> =>
        control.kind === "enum" && Boolean(control.prop),
    )
    .sort((a, b) => axisPriority(a.name) - axisPriority(b.name));

  for (const axis of axes) {
    const values = { ...base, ...AXIS_BASE[spec.slug]?.[axis.name] };
    let items = stageItems(spec, values, axis.name);
    if (spec.slug === "progress-bar") {
      items = items.map((item) =>
        item.values.progress === "unknown" && item.caption
          ? { ...item, caption: { ...item.caption, code: "" } }
          : item,
      );
    }

    const section: ExampleSection = {
      id: axis.name,
      title: axis.label,
      spread: axis.name,
      items,
      ...shared,
      divided: dividedFor(spec.slug, shared.fill, axis.name, items.length),
    };

    if (axis.name === "material") {
      section.materialBackdrop = true;
      section.description = MATERIAL_OPT_IN.has(spec.slug)
        ? "기본은 솔리드이며 지정한 면에만 재질을 입힙니다."
        : spec.slug === "bottom-sheet"
          ? "어두운 백드롭에서는 기본이 솔리드이며, 투명 백드롭·비모달에서는 테마 재질을 따릅니다. 개별 지정으로 덮어쓸 수 있습니다."
          : "생략하면 테마 재질을 따르고, 개별 지정으로 덮어쓸 수 있습니다.";
    }

    sections.push(section);
  }

  const states = STATES[spec.slug];
  if (states) {
    sections.push({
      id: "states",
      title: "상태",
      spread: null,
      items: toStageItems(base, states),
      ...shared,
      divided: dividedFor(spec.slug, shared.fill, null, states.length),
    });
  }

  const patterns = PATTERNS[spec.slug];
  if (patterns) {
    sections.push({
      id: "patterns",
      title: "활용",
      spread: null,
      items: toStageItems(base, patterns),
      ...shared,
      divided: dividedFor(spec.slug, shared.fill, null, patterns.length),
    });
  }

  return sections;
}
