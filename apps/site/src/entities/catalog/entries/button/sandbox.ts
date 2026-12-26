// 버튼 작업대. 색·스타일·크기·켜고 끄는 속성은 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 화면에 붙일 이름표, 계약 밖의 조작(비활성·링크·아이콘·전체 너비·텍스트), 프리셋만 적는다.
import type { IconName } from "../../../../shared/config/site-icons";
import contract, { type Contract } from "@haekii-studio/ui/contract";
import {
  COLOR_LABEL,
  DEPTH_LABEL,
  MATERIAL_LABEL,
  SIZE_LABEL,
  VARIANT_LABEL,
} from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/**
 * 미리보기에 쓰는 사이트 아이콘(Solar) 이름. 버튼의 앞 장식(leading)·아이콘 전용(only)과 콜아웃 앞 아이콘(note)이다.
 * 세 미리보기가 이 목록을 받아 그리므로, 아이콘이 더 필요하면 여기에 더한다.
 */
export const BUTTON_ICONS = {
  leading: "plus",
  only: "search",
  note: "info",
} as const satisfies Record<string, IconName>;

/** 버튼 예시 하나의 값. 조작 이름과 같다. */
export interface ButtonValues {
  color: Contract["button"]["color"];
  variant: Contract["button"]["variant"];
  size: Contract["button"]["size"];
  material: Contract["button"]["material"];
  depth: Contract["button"]["depth"] | "";
  loading: boolean;
  withCaret: boolean;
  /** 글자 앞에 아이콘 장식을 둔다(start 자리) */
  icon: boolean;
  /** 글자 없이 아이콘만 넣는다. 버튼이 스스로 정사각형이 된다 */
  iconOnly: boolean;
  /** 줄 폭을 채운다. 속성이 아니라 CSS width로 준다 */
  fullWidth: boolean;
  disabled: boolean;
  link: boolean;
  text: string;
}

/** 링크로 쓴 예시가 가리키는 주소. 미리보기 안에서는 이동하지 않는다. */
export const BUTTON_LINK = "/docs";

export const BUTTON_SANDBOX: SandboxSpec = {
  slug: "button",
  controls: [
    ...contractControls(contract.button, {
      color: COLOR_LABEL,
      variant: VARIANT_LABEL,
      size: SIZE_LABEL,
      material: MATERIAL_LABEL,
      depth: DEPTH_LABEL,
      loading: { label: "로딩", group: "동작" },
      withCaret: { label: "화살표 표시" },
    }),
    { kind: "flag", name: "icon", label: "앞 아이콘", group: "모양" },
    { kind: "flag", name: "iconOnly", label: "아이콘만", group: "모양" },
    { kind: "flag", name: "fullWidth", label: "전체 너비", group: "모양" },
    { kind: "flag", name: "disabled", label: "비활성", prop: "disabled", group: "동작" },
    { kind: "flag", name: "link", label: "링크로 이동", prop: "href", group: "동작" },
    { kind: "text", name: "text", label: "텍스트", default: "저장" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    { id: "colors", label: "색 비교", spread: "color", values: {} },
    { id: "variants", label: "스타일 비교", spread: "variant", values: {} },
    {
      id: "danger",
      label: "되돌릴 수 없는 동작",
      spread: "variant",
      values: { color: "danger", text: "삭제" },
    },
    { id: "size", label: "크기와 아이콘", spread: "size", values: { icon: true, text: "새 문서" } },
    {
      id: "icon-only",
      label: "아이콘 버튼",
      spread: "variant",
      values: { iconOnly: true, text: "검색" },
    },
    { id: "loading", label: "로딩", spread: "variant", values: { loading: true } },
    {
      id: "caret",
      label: "메뉴 여는 버튼",
      spread: null,
      values: { variant: "outlined", withCaret: true, text: "작업" },
    },
    {
      id: "submit",
      label: "폼 제출",
      spread: null,
      values: { color: "brand", fullWidth: true, size: "l", text: "보내기" },
    },
    { id: "disabled", label: "비활성", spread: "variant", values: { disabled: true } },
    {
      id: "link",
      label: "링크",
      spread: null,
      values: { variant: "outlined", link: true, text: "문서 보기" },
    },
  ],
};
