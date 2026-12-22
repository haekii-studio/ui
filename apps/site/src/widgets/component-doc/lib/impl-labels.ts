import type { Impl } from "@/entities/catalog/client";

/** 구현을 화면에 부르는 이름. 구현 고르기 탭과 미리보기 이름표(iframe title 등)가 함께 쓴다. */
export const IMPL_LABELS: Record<Impl, string> = {
  react: "리액트",
  angular: "앵귤러",
};
