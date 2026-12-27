// 빈 상태 작업대. 크기는 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 일러스트 스타일(클레이 · 일러스트 · 픽셀), 크루(Bite · Glyph), 상태, 아이콘·동작 켜기, 예시 문구만 적는다.
// 3D WebP 주소는 무대마다 따로 푼다(사이트는 번들러, Angular 견본 앱은 정적 경로).
import {
  scene2dDataUri,
  scene3dRelativePath,
  scenePixelDataUri,
  type SceneCrew,
  type SceneKind,
} from "@haekii-studio/ui/assets/empty-state";
import type { IconName } from "../../../../shared/config/site-icons";
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { SIZE_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 예시가 쓰는 아이콘(사이트 아이콘 이름). Angular 견본 앱도 이 묶음에서 아이콘을 골라 싣는다. */
export const EMPTY_STATE_ICONS = { inbox: "inbox" } as const satisfies Record<string, IconName>;
export type EmptyStateIcon = keyof typeof EMPTY_STATE_ICONS;

/** 빈 상태 예시 하나의 값. 조작 이름과 같다. */
export interface EmptyStateValues {
  size: Contract["emptyState"]["size"];
  /** 그림 자리의 일러스트 스타일. 3d는 클레이 WebP, 2d는 일러스트 SVG, pixel은 픽셀 SVG, none이면 그림 없음 */
  art: "3d" | "2d" | "pixel" | "none";
  /** 크루(Bite · Glyph) */
  crew: SceneCrew;
  /** 무엇이 비었는지(상태). 그림과 문구가 함께 바뀐다 */
  kind: SceneKind;
  /** 그림 대신 아이콘을 둔다 */
  icon: boolean;
  /** 주 동작 버튼을 빼고 글만 둔다 */
  withoutAction: boolean;
  /** 보조 동작 버튼 */
  secondary: boolean;
}

/** 상태마다 넣을 문구. React·Angular 구현의 미리보기와 코드가 같은 글을 쓴다. */
const EMPTY_STATE_TEXT: Record<
  SceneKind,
  { title: string; description: string; action: string; secondary: string }
> = {
  empty: {
    title: "아직 프로젝트가 없습니다",
    description: "첫 프로젝트를 만들어 팀의 문서와 일정을 한곳에 모아 보세요.",
    action: "새 프로젝트",
    secondary: "예시 둘러보기",
  },
  search: {
    title: "검색 결과가 없습니다",
    description:
      "‘주간 보고’와 맞는 문서를 찾지 못했습니다. 검색어를 줄이거나 다른 낱말로 찾아보세요.",
    action: "검색어 지우기",
    secondary: "필터 초기화",
  },
  "not-found": {
    title: "페이지를 찾을 수 없습니다",
    description: "주소가 바뀌었거나 지워진 문서입니다. 홈에서 다시 찾아보세요.",
    action: "홈으로",
    secondary: "이전 페이지",
  },
  error: {
    title: "일정을 불러오지 못했습니다",
    description: "잠시 서버에 연결할 수 없습니다. 조금 뒤에 다시 시도해 주세요.",
    action: "다시 시도",
    secondary: "상태 확인",
  },
  unselected: {
    title: "선택한 문서가 없습니다",
    description: "왼쪽 목록에서 문서를 고르면 여기에 내용이 보입니다.",
    action: "새 문서",
    secondary: "가져오기",
  },
  welcome: {
    title: "첫 작업 공간이 준비됐습니다",
    description: "도구와 팀원을 연결하고 바로 일을 시작해 보세요.",
    action: "시작하기",
    secondary: "둘러보기",
  },
  done: {
    title: "모든 알림과 검토를 마쳤습니다",
    description: "지금 처리해야 할 대기 항목이 없습니다. 편안하게 다음 작업으로 넘어가세요.",
    action: "홈으로",
    secondary: "기록 보기",
  },
};

/** 그림 없이 아이콘과 글만 둔 예시의 문구. */
const EMPTY_STATE_ICON_TEXT = {
  title: "받은 알림이 없습니다",
  description: "새 댓글이나 일정 변경이 생기면 여기에 모입니다.",
} as const;

/** 코드 보기에 적는 클레이 일러스트 주소의 앞부분. 쓰는 쪽이 패키지의 crews 폴더를 이 경로로 내보낸다고 본다. */
export const EMPTY_STATE_ART_BASE = "/assets/crews/";

/** 예시가 클레이 WebP 그림을 둘 때 `assets/crews/` 아래 상대 경로. 3d가 아니거나 아이콘 모드면 null이다. */
export function emptyStateArtPath(values: EmptyStateValues): string | null {
  if (values.art !== "3d" || values.icon) return null;
  return scene3dRelativePath(values.crew, values.kind);
}

/** 예시가 일러스트 순수 SVG 장면을 둘 때 data URI. 2d가 아니거나 아이콘 모드면 null이다. */
export function emptyStateScene2dUri(values: EmptyStateValues): string | null {
  if (values.art !== "2d" || values.icon) return null;
  return scene2dDataUri(values.crew, values.kind);
}

/** 예시가 픽셀 순수 SVG 장면을 둘 때 data URI. pixel이 아니거나 아이콘 모드면 null이다. */
export function emptyStateScenePixelUri(values: EmptyStateValues): string | null {
  if (values.art !== "pixel" || values.icon) return null;
  return scenePixelDataUri(values.crew, values.kind);
}

/** 예시 문구. 아이콘 예시는 아이콘 문구를, 나머지는 상태 문구를 쓴다. */
export function emptyStateText(values: EmptyStateValues) {
  const text = EMPTY_STATE_TEXT[values.kind];
  return values.icon ? { ...text, ...EMPTY_STATE_ICON_TEXT } : text;
}

export const EMPTY_STATE_SANDBOX: SandboxSpec = {
  slug: "empty-state",
  stageWidth: "fill",
  controls: [
    ...contractControls(contract.emptyState, { size: SIZE_LABEL }),
    {
      kind: "enum",
      name: "art",
      label: "일러스트",
      default: "3d",
      options: [
        { value: "3d", label: "클레이" },
        { value: "2d", label: "일러스트" },
        { value: "pixel", label: "픽셀" },
        { value: "none", label: "없음" },
      ],
    },
    {
      kind: "enum",
      name: "crew",
      label: "크루",
      default: "bite",
      options: [
        { value: "bite", label: "Bite Crew" },
        { value: "glyph", label: "Glyph Crew" },
      ],
    },
    {
      kind: "enum",
      name: "kind",
      label: "상태",
      default: "empty",
      options: [
        { value: "empty", label: "빈 화면" },
        { value: "search", label: "검색 결과 없음" },
        { value: "not-found", label: "찾을 수 없음 (40x)" },
        { value: "error", label: "서버 오류 (50x)" },
        { value: "unselected", label: "분할 보기 미선택" },
        { value: "welcome", label: "환영 · 시작" },
        { value: "done", label: "모두 완료" },
      ],
    },
    { kind: "flag", name: "icon", label: "아이콘", group: "내용" },
    { kind: "flag", name: "withoutAction", label: "동작 빼기", group: "내용" },
    { kind: "flag", name: "secondary", label: "보조 동작", group: "내용" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "sizes", label: "크기 비교", spread: "size", values: {} },
    {
      id: "icon",
      label: "글과 아이콘만",
      spread: null,
      values: { art: "none", icon: true, withoutAction: true },
    },
  ],
};
