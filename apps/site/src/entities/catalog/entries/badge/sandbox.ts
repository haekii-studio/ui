// 배지 작업대. 색·스타일·크기·모양은 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 앞 아이콘·개수 켜기, 예시 문구, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { COLOR_LABEL, SIZE_LABEL, VARIANT_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 배지 예시 하나의 값. 조작 이름과 같다. */
export interface BadgeValues {
  color: Contract["badge"]["color"];
  variant: Contract["badge"]["variant"];
  size: Contract["badge"]["size"];
  shape: Contract["badge"]["shape"];
  /** 글자 앞에 아이콘을 둔다 */
  icon: boolean;
  /** 상태 글 대신 개수를 둔다 */
  count: boolean;
}

/** 색마다 넣을 상태 글. React·Angular 구현의 미리보기와 코드가 같은 글을 쓴다. */
const BADGE_STATUS: Record<BadgeValues["color"], string> = {
  neutral: "초안",
  brand: "새 기능",
  info: "안내",
  success: "완료",
  warning: "검토 중",
  danger: "지연",
};

/** 예시 하나에 넣을 글. 개수 배지면 숫자, 아니면 색에 맞는 상태 글이다. */
export const badgeText = (item: BadgeValues) => (item.count ? "12" : BADGE_STATUS[item.color]);

export const BADGE_SANDBOX: SandboxSpec = {
  slug: "badge",
  controls: [
    ...contractControls(contract.badge, {
      color: COLOR_LABEL,
      variant: VARIANT_LABEL,
      size: SIZE_LABEL,
      shape: { label: "모양", values: { pill: "알약", rounded: "둥근 사각형" } },
    }),
    { kind: "flag", name: "icon", label: "앞 아이콘", group: "모양" },
    { kind: "flag", name: "count", label: "개수", group: "내용" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "colors", label: "색 비교", spread: "color", values: {} },
    { id: "variants", label: "스타일 비교", spread: "variant", values: {} },
    { id: "sizes", label: "크기 비교", spread: "size", values: {} },
  ],
};
