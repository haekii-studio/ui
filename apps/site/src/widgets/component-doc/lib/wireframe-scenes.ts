// 컴포넌트별 와이어프레임 아키타입 매핑 및 실제 맥락 기준 컷신 정의.
// 단순 크기·색·스타일 비교처럼 옵션 탭에서 조작 가능한 축은 컷신으로 중복하지 않고,
// 배치 맥락이나 구조가 확연히 다른 경우만 2~4개 컷신을 둔다.
import { defaultValues, type SandboxSpec, type Values } from "@/entities/catalog/client";

export type WireframeArchetype =
  "modal-footer" | "form-panel" | "toolbar-header" | "list-card" | "app-frame" | "chat-workspace";

export interface CutsceneDef {
  id: string;
  label: string;
  archetype: WireframeArchetype;
  values: Values;
  thumb: "modal" | "form" | "toolbar" | "danger" | "list" | "app" | "chat";
}

interface CutsceneSpec {
  id: string;
  label: string;
  archetype: WireframeArchetype;
  thumb?: CutsceneDef["thumb"];
  overrides?: Values;
}

const thumbForArchetype = (archetype: WireframeArchetype): CutsceneDef["thumb"] => {
  switch (archetype) {
    case "modal-footer":
      return "modal";
    case "form-panel":
      return "form";
    case "toolbar-header":
      return "toolbar";
    case "list-card":
      return "list";
    case "app-frame":
      return "app";
    case "chat-workspace":
      return "chat";
  }
};

const ARCHETYPE_BY_SLUG: Record<string, WireframeArchetype> = {
  "sidebar-navigation": "app-frame",
  "modal-dialog": "modal-footer",
  "alert-dialog": "modal-footer",
  drawer: "app-frame",
  "bottom-sheet": "app-frame",
  toast: "app-frame",
  "page-progress": "app-frame",
  popover: "toolbar-header",
  tooltip: "toolbar-header",
  select: "form-panel",
  combobox: "form-panel",
  textarea: "form-panel",
  switch: "form-panel",
  table: "list-card",
  spinner: "list-card",
  skeleton: "list-card",
  callout: "chat-workspace",
  "work-log": "chat-workspace",
};

// 구조·맥락이 확연히 다른 컴포넌트만 명시적 컷신 목록을 둔다.
// 여기에 없는 단일 역할 컴포넌트(18종)는 고유 아키타입 1개만 반환해 하단 컷신 바를 숨긴다.
const CURATED_CUTSCENES: Partial<Record<string, CutsceneSpec[]>> = {
  // 5개 실전 상태·맥락 장면 (1종 — 기존 토글 스위치 벽 대체)
  button: [
    {
      id: "modal",
      label: "모달 저장",
      archetype: "modal-footer",
      thumb: "modal",
      overrides: { color: "neutral", variant: "accent", text: "저장" },
    },
    {
      id: "loading",
      label: "로딩 중",
      archetype: "modal-footer",
      thumb: "form",
      overrides: { color: "neutral", variant: "accent", loading: true, text: "저장" },
    },
    {
      id: "icon",
      label: "아이콘 버튼",
      archetype: "toolbar-header",
      thumb: "toolbar",
      overrides: { color: "neutral", variant: "outlined", iconOnly: true },
    },
    {
      id: "caret",
      label: "메뉴 화살표",
      archetype: "toolbar-header",
      thumb: "list",
      overrides: { color: "neutral", variant: "outlined", withCaret: true, text: "작업" },
    },
    {
      id: "danger",
      label: "삭제 위험",
      archetype: "modal-footer",
      thumb: "danger",
      overrides: { color: "danger", variant: "accent", text: "삭제" },
    },
  ],

  // 뚜렷한 2개 장면 (19종)
  tabs: [
    { id: "horizontal", label: "가로 탭", archetype: "toolbar-header", overrides: {} },
    {
      id: "vertical",
      label: "세로 목록",
      archetype: "app-frame",
      overrides: { orientation: "vertical" },
    },
  ],
  divider: [
    { id: "line", label: "가로선", archetype: "list-card", overrides: {} },
    { id: "label", label: "가운데 글", archetype: "form-panel", overrides: { label: true } },
  ],
  "radio-group": [
    { id: "vertical", label: "세로 목록", archetype: "form-panel", overrides: {} },
    {
      id: "horizontal",
      label: "가로 배치",
      archetype: "form-panel",
      overrides: { orientation: "horizontal" },
    },
  ],
  "date-picker": [
    { id: "popup", label: "입력 팝업", archetype: "form-panel", overrides: {} },
    {
      id: "inline",
      label: "인라인 달력",
      archetype: "list-card",
      overrides: { inline: true, value: "2026-06-15" },
    },
  ],
  "time-picker": [
    { id: "popup", label: "입력 팝업", archetype: "form-panel", overrides: {} },
    {
      id: "inline",
      label: "인라인 패널",
      archetype: "list-card",
      overrides: { inline: true, value: "09:30" },
    },
  ],
  card: [
    { id: "base", label: "기본", archetype: "list-card", overrides: {} },
    {
      id: "full",
      label: "미디어·푸터",
      archetype: "list-card",
      overrides: { media: true, footer: true },
    },
  ],
  avatar: [
    { id: "single", label: "단독", archetype: "list-card", overrides: {} },
    { id: "group", label: "묶음", archetype: "toolbar-header", overrides: { group: true } },
  ],
  field: [
    { id: "single", label: "단일 필드", archetype: "form-panel", overrides: {} },
    { id: "group", label: "필드 묶음", archetype: "form-panel", overrides: { group: true } },
  ],
  "progress-bar": [
    { id: "determinate", label: "진행률", archetype: "list-card", overrides: {} },
    {
      id: "unknown",
      label: "불확정",
      archetype: "list-card",
      overrides: { progress: "unknown" },
    },
  ],
  breadcrumb: [
    { id: "base", label: "기본 경로", archetype: "toolbar-header", overrides: {} },
    { id: "long", label: "긴 경로", archetype: "toolbar-header", overrides: { long: true } },
  ],
  pagination: [
    {
      id: "page",
      label: "페이지 선택",
      archetype: "list-card",
      overrides: { mode: "page", showPageSize: true },
    },
    {
      id: "cursor",
      label: "커서 이동",
      archetype: "list-card",
      overrides: { mode: "cursor", showPageSize: false },
    },
  ],
  "load-more": [
    {
      id: "more",
      label: "더 보기",
      archetype: "list-card",
      overrides: { showProgress: true, align: "center" },
    },
    {
      id: "exhausted",
      label: "모두 불러옴",
      archetype: "list-card",
      overrides: { showProgress: true, exhausted: true },
    },
  ],
  badge: [
    { id: "label", label: "상태 라벨", archetype: "toolbar-header", overrides: {} },
    {
      id: "count",
      label: "개수",
      archetype: "list-card",
      overrides: { count: true, color: "danger", variant: "accent" },
    },
  ],
  checkbox: [
    {
      id: "checked",
      label: "개별 선택",
      archetype: "form-panel",
      overrides: { checked: true },
    },
    {
      id: "indeterminate",
      label: "일부 선택",
      archetype: "list-card",
      overrides: { indeterminate: true, text: "모두 고르기" },
    },
  ],
  "empty-state": [
    { id: "illustrated", label: "일러스트", archetype: "list-card", overrides: {} },
    {
      id: "minimal",
      label: "글·아이콘",
      archetype: "list-card",
      overrides: { art: "none", icon: true, withoutAction: true },
    },
  ],
  "chat-thread": [
    { id: "active", label: "대화 중", archetype: "chat-workspace", overrides: {} },
    { id: "empty", label: "빈 대화", archetype: "chat-workspace", overrides: { empty: true } },
  ],
  "chat-message": [
    { id: "assistant", label: "어시스턴트", archetype: "chat-workspace", overrides: {} },
    {
      id: "user",
      label: "사용자",
      archetype: "chat-workspace",
      overrides: { sender: "user" },
    },
  ],
  "chat-composer": [
    {
      id: "idle",
      label: "입력 대기",
      archetype: "chat-workspace",
      overrides: { withToolbar: true },
    },
    {
      id: "streaming",
      label: "응답 중",
      archetype: "chat-workspace",
      overrides: { withToolbar: true, streaming: true },
    },
  ],
  "text-field": [
    { id: "form", label: "폼 입력", archetype: "form-panel", overrides: { value: "" } },
    {
      id: "toolbar",
      label: "툴바 검색",
      archetype: "toolbar-header",
      overrides: { value: "주간 프로젝트 회의록" },
    },
  ],
  "segmented-control": [
    {
      id: "toolbar",
      label: "툴바 전환",
      archetype: "toolbar-header",
      overrides: { fullWidth: false },
    },
    {
      id: "full",
      label: "전체폭",
      archetype: "form-panel",
      overrides: { fullWidth: true },
    },
  ],
  "dropdown-menu": [
    {
      id: "row",
      label: "문서 행",
      archetype: "list-card",
      overrides: { variant: "outlined" },
    },
    {
      id: "header",
      label: "헤더 툴바",
      archetype: "toolbar-header",
      overrides: { variant: "filled" },
    },
  ],
};

// 단일 장면에서 기본값 위에 덮어써야 상태가 자연스럽게 드러나는 컴포넌트.
const SINGLE_SCENE_OVERRIDES: Partial<Record<string, Values>> = {
  "page-progress": { color: "brand", state: "running" },
  "work-log": { open: true },
};

// 값 자체가 존재하는지 확인해 잘못된 키를 덮어쓰지 않는다.
const safeOverlay = (base: Values, overrides: Values): Values => {
  const next: Values = { ...base };
  for (const [key, val] of Object.entries(overrides)) {
    if (key in base) next[key] = val;
  }
  return next;
};

const hasOverlayOpenFlag = (spec: SandboxSpec): boolean =>
  spec.controls.some((c) => c.kind === "flag" && c.name === "open" && c.group === "보기");

export function buildCutscenes(slug: string, spec: SandboxSpec): CutsceneDef[] {
  const base = defaultValues(spec);
  if (hasOverlayOpenFlag(spec)) base.open = false;

  const curated = CURATED_CUTSCENES[slug];
  if (curated) {
    return curated.map((entry) => ({
      id: entry.id,
      label: entry.label,
      archetype: entry.archetype,
      thumb: entry.thumb ?? thumbForArchetype(entry.archetype),
      values: entry.overrides ? safeOverlay(base, entry.overrides) : { ...base },
    }));
  }

  const archetype = ARCHETYPE_BY_SLUG[slug] ?? "form-panel";
  const singleOverrides = SINGLE_SCENE_OVERRIDES[slug];
  return [
    {
      id: "base",
      label: "기본",
      archetype,
      thumb: thumbForArchetype(archetype),
      values: singleOverrides ? safeOverlay(base, singleOverrides) : base,
    },
  ];
}
