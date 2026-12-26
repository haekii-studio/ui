// 사이드바 작업대. 크기·접힌 레일은 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 접는 묶음·배지·하위 메뉴·비활성 항목·머리말과 푸터 켜기, 예시 메뉴, 프리셋만 적는다.
import type { IconName } from "../../../../shared/config/site-icons";
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { DEPTH_LABEL, SIZE_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 항목 아이콘. 역할: 사이트 아이콘 이름. Angular 견본 앱의 아이콘 묶음도 여기서 읽는다. */
export const SIDEBAR_NAVIGATION_ICONS = {
  overview: "grid",
  schedule: "calendar",
  docs: "document",
  project: "folder",
  settings: "settings",
} as const satisfies Record<string, IconName>;

export type SidebarNavigationIcon = keyof typeof SIDEBAR_NAVIGATION_ICONS;

/** 사이드바 예시 하나의 값. 조작 이름과 같다. */
export interface SidebarNavigationValues {
  size: Contract["sidebarNavigation"]["size"];
  depth: Contract["sidebarNavigation"]["depth"] | "";
  collapsed: boolean;
  /** 프로젝트 묶음을 제목을 눌러 접고 펼친다 */
  collapsible: boolean;
  /** 일정·문서 항목 끝에 개수 배지를 둔다 */
  badges: boolean;
  /** 항목 끝에 단축키 같은 보조 요소를 둔다 */
  endSlot: boolean;
  /** 프로젝트 항목 하나 아래에 하위 메뉴를 둔다 */
  nested: boolean;
  /** 프로젝트 항목 하나를 비활성으로 둔다 */
  disabled: boolean;
  /** 위에 작업 공간 이름, 아래에 설정 링크를 둔다 */
  frame: boolean;
  /** 좁은 칸(개요 카드·변형 표)에 맞춰 제목 없는 묶음 하나로 줄인다. 조작에는 없다 */
  compact?: boolean;
}

/** 항목 하나. href가 없으면 비활성 항목이다. */
export interface SidebarNavigationLink {
  label: string;
  href: string;
  icon?: SidebarNavigationIcon;
  current?: boolean;
  badge?: string;
  end?: string;
  disabled?: boolean;
  items?: readonly SidebarNavigationLink[];
}

/** 묶음 하나. id는 제목과 묶음을 잇는 id의 꼬리다. */
interface SidebarNavigationGroupEntry {
  id: string;
  heading: string | null;
  collapsible: boolean;
  items: readonly SidebarNavigationLink[];
}

/** 예시 문구. React·Angular 구현의 미리보기와 코드가 같은 메뉴를 쓴다. */
export const SIDEBAR_NAVIGATION_TEXT = {
  label: "주 메뉴",
  header: "작업 공간",
  /** 미리보기에서 사이드바를 담는 칸의 폭. 실제 화면에서는 쓰는 쪽 배치가 정한다 */
  width: "14rem",
} as const;

/** 예시 하나에 놓을 머리말·묶음·푸터. */
export function sidebarNavigationData(item: SidebarNavigationValues) {
  const work: SidebarNavigationLink[] = [
    {
      label: "개요",
      href: "/overview",
      icon: "overview",
      end: item.endSlot ? "⌘K" : undefined,
    },
    {
      label: "일정",
      href: "/schedule",
      icon: "schedule",
      current: true,
      badge: item.badges ? "3" : undefined,
    },
    { label: "문서", href: "/docs", icon: "docs", badge: item.badges ? "12" : undefined },
  ];
  if (item.compact)
    return {
      header: null,
      groups: [{ id: "work", heading: null, collapsible: false, items: work }],
      footer: null,
    };
  const projects: SidebarNavigationLink[] = [
    {
      label: "디자인 시스템",
      href: "/projects/design-system",
      icon: "project",
      items: item.nested
        ? [
            { label: "컴포넌트", href: "/projects/design-system/components" },
            { label: "토큰", href: "/projects/design-system/tokens" },
          ]
        : undefined,
    },
    { label: "문서 개편", href: "/projects/docs-revamp", icon: "project" },
    {
      label: "분기 보고서",
      href: "/projects/quarterly-report",
      icon: "project",
      disabled: item.disabled,
    },
  ];
  const groups: SidebarNavigationGroupEntry[] = [
    { id: "work", heading: "업무", collapsible: false, items: work },
    { id: "projects", heading: "프로젝트", collapsible: item.collapsible, items: projects },
  ];
  return {
    header: item.frame ? SIDEBAR_NAVIGATION_TEXT.header : null,
    groups,
    footer: item.frame
      ? ({ label: "팀 설정", href: "/settings", icon: "settings" } as SidebarNavigationLink)
      : null,
  };
}

export const SIDEBAR_NAVIGATION_SANDBOX: SandboxSpec = {
  slug: "sidebar-navigation",
  controls: [
    ...contractControls(contract.sidebarNavigation, {
      size: SIZE_LABEL,
      depth: DEPTH_LABEL,
      collapsed: { label: "접힌 레일", group: "모양" },
    }),
    { kind: "flag", name: "collapsible", label: "접는 묶음", group: "동작" },
    { kind: "flag", name: "badges", label: "배지", group: "내용" },
    { kind: "flag", name: "endSlot", label: "끝 보조 요소", group: "내용" },
    { kind: "flag", name: "nested", label: "하위 메뉴", group: "내용" },
    { kind: "flag", name: "frame", label: "머리말과 푸터", group: "내용" },
    { kind: "flag", name: "disabled", label: "비활성 항목", group: "상태" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "compact", label: "좁은 칸", spread: null, values: { badges: true, compact: true } },
    { id: "sizes", label: "크기 비교", spread: "size", values: {} },
  ],
};
