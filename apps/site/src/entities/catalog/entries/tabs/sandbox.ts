// 탭 작업대. 스타일·크기·방향은 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 아이콘·배지·비활성 탭 켜기, 예시 탭 묶음, 프리셋만 적는다.
import type { IconName } from "../../../../shared/config/site-icons";
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { DEPTH_LABEL, SIZE_LABEL, VARIANT_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 탭 아이콘. 역할: 사이트 아이콘 이름. Angular 견본 앱의 아이콘 묶음도 여기서 읽는다. */
export const TABS_ICONS = {
  tabOverview: "grid",
  tabActivity: "history",
  tabFiles: "document",
  tabSettings: "settings",
} as const satisfies Record<string, IconName>;

export type TabsIcon = keyof typeof TABS_ICONS;

/** 탭 예시 하나의 값. 조작 이름과 같다. */
export interface TabsValues {
  variant: Contract["tabs"]["variant"];
  size: Contract["tabs"]["size"];
  orientation: Contract["tabs"]["orientation"];
  depth: Contract["tabs"]["depth"] | "";
  /** 예시 탭 묶음. 문서 보기는 패널이 있고, 기간은 패널 없이 탭 목록만 둔다 */
  set: "document" | "period";
  /** 탭 이름 앞에 아이콘을 둔다 */
  icons: boolean;
  /** 활동 탭 끝에 개수 배지를 둔다 */
  badge: boolean;
  /** 탭 하나를 비활성으로 둔다 */
  disabled: boolean;
}

/** 탭 하나. content가 없으면 패널 없이 탭 목록만 그린다. */
export interface TabsEntry {
  value: string;
  label: string;
  icon?: TabsIcon;
  badge?: string;
  disabled?: boolean;
  content?: string;
}

/** 예시 하나에 놓을 탭 목록 이름·처음 고른 값·탭. React·Angular 구현의 미리보기와 코드가 같은 탭을 쓴다. */
export function tabsData(item: TabsValues) {
  if (item.set === "period") {
    const tabs: TabsEntry[] = [
      { value: "day", label: "일간" },
      { value: "week", label: "주간" },
      { value: "month", label: "월간", disabled: item.disabled },
      { value: "year", label: "연간" },
    ];
    return { label: "기간", value: "week", tabs };
  }
  const tabs: TabsEntry[] = [
    {
      value: "overview",
      label: "개요",
      icon: item.icons ? "tabOverview" : undefined,
      content: "프로젝트 목표와 이번 분기 일정을 한눈에 봅니다.",
    },
    {
      value: "activity",
      label: "활동",
      icon: item.icons ? "tabActivity" : undefined,
      badge: item.badge ? "3" : undefined,
      content: "최근 변경 기록과 댓글을 시간순으로 봅니다.",
    },
    {
      value: "files",
      label: "문서",
      icon: item.icons ? "tabFiles" : undefined,
      content: "프로젝트에 첨부한 문서를 모아 봅니다.",
    },
    {
      value: "settings",
      label: "설정",
      icon: item.icons ? "tabSettings" : undefined,
      disabled: item.disabled,
      content: "알림과 공개 범위를 정합니다.",
    },
  ];
  return { label: "문서 보기", value: "overview", tabs };
}

export const TABS_SANDBOX: SandboxSpec = {
  slug: "tabs",
  controls: [
    ...contractControls(contract.tabs, {
      variant: VARIANT_LABEL,
      size: SIZE_LABEL,
      orientation: { label: "방향", values: { horizontal: "가로", vertical: "세로" } },
      depth: DEPTH_LABEL,
    }),
    {
      kind: "enum",
      name: "set",
      label: "탭 묶음",
      options: [
        { value: "document", label: "문서 보기" },
        { value: "period", label: "기간" },
      ],
      default: "document",
    },
    { kind: "flag", name: "icons", label: "앞 아이콘", group: "내용" },
    { kind: "flag", name: "badge", label: "끝 배지", group: "내용" },
    { kind: "flag", name: "disabled", label: "비활성 탭", group: "상태" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "variants", label: "스타일 비교", spread: "variant", values: {} },
    { id: "sizes", label: "크기 비교", spread: "size", values: {} },
    { id: "vertical", label: "세로 목록", spread: null, values: { orientation: "vertical" } },
    {
      id: "period",
      label: "보기 전환",
      spread: null,
      values: { set: "period", variant: "filled" },
    },
  ],
  stageWidth: "fill",
};
