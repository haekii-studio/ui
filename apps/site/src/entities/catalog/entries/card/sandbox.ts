// 카드 작업대. 스타일·크기(여백)는 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 자리(미디어·푸터)와 클릭 가능 카드 켜기, 예시 문구, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { DEPTH_LABEL, MATERIAL_LABEL, SIZE_LABEL, VARIANT_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 카드 예시 하나의 값. 조작 이름과 같다. */
export interface CardValues {
  variant: Contract["card"]["variant"];
  size: Contract["card"]["size"];
  material: Contract["card"]["material"];
  depth: Contract["card"]["depth"] | "";
  /** 미디어 자리를 둔다 */
  media: boolean;
  /** 푸터를 둔다 */
  footer: boolean;
  /** 제목을 카드 전체를 덮는 링크로 둔다 */
  link: boolean;
}

/** 예시 미디어 자리. 이미지 파일 대신 브랜드 색 면으로 채운다. 세 미리보기가 같은 모양을 쓴다. */
export const CARD_MEDIA_STYLE = "height: 8rem; background: var(--hkui-sys-color-brand-fill-normal)";

/** 예시 문구. React·Angular 구현의 미리보기와 코드가 같은 글을 쓴다. */
export const CARD_TEXT = {
  title: "주간 회의록",
  body: "지난주 결정 사항과 다음 할 일을 정리했습니다.",
  footer: "3일 전 수정",
  href: "/docs",
};

export const CARD_SANDBOX: SandboxSpec = {
  slug: "card",
  stageWidth: "fill",
  controls: [
    ...contractControls(contract.card, {
      variant: VARIANT_LABEL,
      size: SIZE_LABEL,
      material: MATERIAL_LABEL,
      depth: DEPTH_LABEL,
    }),
    { kind: "flag", name: "media", label: "미디어", group: "자리" },
    { kind: "flag", name: "footer", label: "푸터", group: "자리" },
    { kind: "flag", name: "link", label: "클릭 가능", group: "동작" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "variants", label: "스타일 비교", spread: "variant", values: {} },
    { id: "sizes", label: "여백 크기 비교", spread: "size", values: {} },
    {
      id: "full",
      label: "미디어와 푸터",
      spread: null,
      values: { media: true, footer: true },
    },
    {
      id: "link",
      label: "링크 카드",
      spread: null,
      values: { media: true, link: true },
    },
  ],
};
