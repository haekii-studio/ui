// 콜아웃 작업대. 색·스타일·크기는 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 아이콘 빼기, 예시 문구, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { COLOR_LABEL, SIZE_LABEL, VARIANT_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 콜아웃 예시 하나의 값. 조작 이름과 같다. */
export interface CalloutValues {
  color: Contract["callout"]["color"];
  variant: Contract["callout"]["variant"];
  size: Contract["callout"]["size"];
  /** 앞 아이콘을 빼고 글만 둔다 */
  withoutIcon: boolean;
}

/** 색마다 넣을 문구. React·Angular 구현의 미리보기와 코드가 같은 글을 쓴다. */
export const CALLOUT_TEXT: Record<CalloutValues["color"], { title: string; body: string }> = {
  neutral: { title: "설정은 다음 로그인부터 반영됩니다", body: "지금 열린 화면은 그대로 둡니다." },
  brand: {
    title: "새 보기 방식이 생겼습니다",
    body: "보기 설정에서 표와 카드 중에 고를 수 있습니다.",
  },
  info: {
    title: "외부 연동 안내",
    body: "워크스페이스 설정에서 연결 상태를 확인할 수 있습니다.",
  },
  success: { title: "변경 내용을 저장했습니다", body: "이제 이 창을 닫아도 됩니다." },
  warning: { title: "곧 로그인이 끝납니다", body: "고치던 내용을 먼저 저장해 주세요." },
  danger: {
    title: "삭제한 프로젝트는 되살릴 수 없습니다",
    body: "팀원 모두의 목록에서 함께 사라집니다.",
  },
};

export const CALLOUT_SANDBOX: SandboxSpec = {
  slug: "callout",
  stageWidth: "fill",
  controls: [
    ...contractControls(contract.callout, {
      color: COLOR_LABEL,
      variant: VARIANT_LABEL,
      size: SIZE_LABEL,
    }),
    { kind: "flag", name: "withoutIcon", label: "아이콘 빼기", group: "모양" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "colors", label: "색 비교", spread: "color", values: {} },
    { id: "variants", label: "스타일 비교", spread: "variant", values: {} },
    { id: "sizes", label: "크기 비교", spread: "size", values: {} },
    {
      id: "danger",
      label: "되돌릴 수 없는 동작 안내",
      spread: null,
      values: { color: "danger" },
    },
    { id: "plain-text", label: "아이콘 없이", spread: null, values: { withoutIcon: true } },
  ],
};
