// 브레드크럼 작업대. 크기는 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 긴 경로 켜기, 예시 경로, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { SIZE_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 브레드크럼 예시 하나의 값. 조작 이름과 같다. */
export interface BreadcrumbValues {
  size: Contract["breadcrumb"]["size"];
  /** 단계가 많아 줄이 넘치는 긴 경로를 둔다 */
  long: boolean;
}

/** 경로 항목 하나. href가 없으면 링크가 아닌 현재 페이지다. */
interface BreadcrumbEntry {
  label: string;
  href?: string;
}

/** 예시 문구. React·Angular 구현의 미리보기와 코드가 같은 경로를 쓴다. */
const BREADCRUMB_TEXT = {
  short: [
    { label: "홈", href: "/" },
    { label: "프로젝트", href: "/projects" },
    { label: "분기 보고서" },
  ],
  long: [
    { label: "홈", href: "/" },
    { label: "프로젝트", href: "/projects" },
    { label: "디자인 시스템", href: "/projects/design-system" },
    { label: "문서", href: "/projects/design-system/docs" },
    { label: "회의록", href: "/projects/design-system/docs/meetings" },
    { label: "다음 분기 일정과 담당자 정리" },
  ],
} as const satisfies {
  short: readonly BreadcrumbEntry[];
  long: readonly BreadcrumbEntry[];
};

/** 예시 하나에 놓을 경로. */
export const breadcrumbEntries = (item: BreadcrumbValues): readonly BreadcrumbEntry[] =>
  item.long ? BREADCRUMB_TEXT.long : BREADCRUMB_TEXT.short;

export const BREADCRUMB_SANDBOX: SandboxSpec = {
  slug: "breadcrumb",
  controls: [
    ...contractControls(contract.breadcrumb, { size: SIZE_LABEL }),
    { kind: "flag", name: "long", label: "긴 경로", group: "내용" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "sizes", label: "크기 비교", spread: "size", values: {} },
    { id: "long", label: "긴 경로", spread: null, values: { long: true } },
  ],
};
