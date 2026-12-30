// 페이지네이션 작업대. 이동 방식·크기·경계선은 계약(CSS 머리말)에서 만들고,
// 여기서는 표시 개수 토글, 비활성 토글, 프리셋 장면을 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { SIZE_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 페이지네이션 예시 하나의 값. 조작 이름과 같다. */
export interface PaginationValues {
  mode: Contract["pagination"]["mode"];
  size: Contract["pagination"]["size"];
  border: Contract["pagination"]["border"];
  /** 페이지당 표시 개수 선택 상자를 함께 보여 준다 */
  showPageSize: boolean;
  /** 전체 조작을 비활성 상태로 둔다 */
  disabled: boolean;
}

export const PAGINATION_SANDBOX: SandboxSpec = {
  slug: "pagination",
  stageWidth: "fill",
  controls: [
    ...contractControls(contract.pagination, {
      mode: { label: "방식", values: { page: "페이지", cursor: "커서" } },
      size: SIZE_LABEL,
      border: { label: "상단 경계선", values: { top: "표시", none: "없음" } },
    }),
    { kind: "flag", name: "showPageSize", label: "표시 개수", group: "구성" },
    { kind: "flag", name: "disabled", label: "비활성", group: "상태" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: { showPageSize: true } },
    {
      id: "cursor",
      label: "커서 이동",
      spread: null,
      values: { mode: "cursor", showPageSize: false },
    },
    { id: "sizes", label: "크기 비교", spread: "size", values: { showPageSize: true } },
    { id: "compact", label: "표시 개수 숨김", spread: null, values: { showPageSize: false } },
  ],
};
