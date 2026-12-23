// 페이지 진행 막대 작업대. 색과 진행 상태를 조합해 본다.
import type { Contract } from "@haekii-studio/ui/contract";
import type { SandboxSpec } from "../../model/sandbox";

/** 페이지 진행 막대 예시 하나의 값. */
export interface PageProgressValues {
  color: Contract["pageProgress"]["color"];
  state: "running" | "idle";
}

export const pageProgressActive = (state: PageProgressValues["state"]) => state !== "idle";

export const PAGE_PROGRESS_SANDBOX: SandboxSpec = {
  slug: "page-progress",
  controls: [
    {
      kind: "enum",
      name: "color",
      label: "색",
      prop: "color",
      default: "brand",
      options: [
        { value: "brand", label: "브랜드" },
        { value: "neutral", label: "중립" },
        { value: "info", label: "정보" },
        { value: "success", label: "성공" },
        { value: "warning", label: "경고" },
        { value: "danger", label: "위험" },
      ],
    },
    {
      kind: "enum",
      name: "state",
      label: "상태",
      prop: "active",
      default: "running",
      options: [
        { value: "running", label: "진행 중" },
        { value: "idle", label: "대기" },
      ],
    },
  ],
  scenes: [
    { id: "base", label: "진행 중", spread: null, values: { color: "brand", state: "running" } },
    { id: "colors", label: "색", spread: "color", values: { state: "running" } },
  ],
};
