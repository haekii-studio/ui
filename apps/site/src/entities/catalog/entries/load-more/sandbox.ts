// 더 보기 버튼 작업대. 크기·정렬·불러오는 중·모두 불러옴은 계약(CSS 머리말)에서 만들고,
// 여기서는 건수·진행 막대 토글과 프리셋 장면을 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { SIZE_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 더 보기 버튼 예시 하나의 값. 조작 이름과 같다. */
export interface LoadMoreValues {
  size: Contract["loadMore"]["size"];
  align: Contract["loadMore"]["align"];
  loading: boolean;
  exhausted: boolean;
  /** 현재 표시 건수와 얇은 진행 막대를 함께 보여 준다 */
  showProgress: boolean;
}

export const LOAD_MORE_SANDBOX: SandboxSpec = {
  slug: "load-more",
  stageWidth: "fill",
  controls: [
    ...contractControls(contract.loadMore, {
      size: SIZE_LABEL,
      align: { label: "정렬", values: { center: "가운데", start: "왼쪽", stretch: "전체 폭" } },
      loading: { label: "불러오는 중", group: "상태" },
      exhausted: { label: "모두 불러옴", group: "상태" },
    }),
    { kind: "flag", name: "showProgress", label: "건수 · 진행 막대", group: "구성" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: { showProgress: true } },
    {
      id: "stretch",
      label: "전체 폭",
      spread: null,
      values: { align: "stretch", showProgress: true },
    },
    {
      id: "loading",
      label: "불러오는 중",
      spread: null,
      values: { loading: true, showProgress: true },
    },
    {
      id: "exhausted",
      label: "모두 불러옴",
      spread: null,
      values: { exhausted: true, showProgress: true },
    },
    { id: "sizes", label: "크기 비교", spread: "size", values: { showProgress: true } },
  ],
};
