// 드롭다운 메뉴 작업대. 메뉴 자체에는 고를 속성이 없어, 여는 버튼의 스타일·크기를 버튼 계약(CSS 머리말)에서 가져오고
// 여기서는 이름표, 열어 두기, 예시 항목, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import {
  DEPTH_LABEL,
  MATERIAL_LABEL,
  PRESENTATION_LABEL,
  SIZE_LABEL,
  VARIANT_LABEL,
} from "../../model/labels";
import { contractControls, type Control, type SandboxSpec } from "../../model/sandbox";

/** 예시 항목. 구분선은 "separator"다. React·Angular 구현의 미리보기와 코드가 같은 목록을 쓴다. */
export const MENU_ITEMS: readonly (
  { value: string; label: string; color?: "danger"; disabled?: boolean } | "separator"
)[] = [
  { value: "rename", label: "이름 바꾸기" },
  { value: "duplicate", label: "복제" },
  { value: "archive", label: "보관", disabled: true },
  "separator",
  { value: "delete", label: "삭제", color: "danger" },
];

/** 드롭다운 메뉴 예시 하나의 값. 조작 이름과 같다. */
export interface DropdownMenuValues {
  variant: Contract["button"]["variant"];
  size: Contract["button"]["size"];
  material: Contract["dropdownMenu"]["material"] | "";
  depth: Contract["dropdownMenu"]["depth"] | "";
  presentation: Contract["dropdownMenu"]["presentation"];
  open: boolean;
}

/** 버튼 계약의 값 목록으로 여는 버튼 조작을 만든다. 메뉴의 기본 스타일은 테두리다. */
const buttonControl = (
  name: "variant" | "size",
  label: string,
  labels: Record<string, string>,
  fallback: string,
): Control => {
  const attribute = contract.button[name];
  if (attribute.kind !== "enum") throw new Error(`버튼 계약에 값 목록이 없습니다: ${name}`);
  return {
    kind: "enum",
    name,
    label,
    prop: name,
    default: fallback,
    options: attribute.values.map((value) => ({ value, label: labels[value] ?? value })),
  };
};

export const DROPDOWN_MENU_SANDBOX: SandboxSpec = {
  slug: "dropdown-menu",
  // 펼친 메뉴가 미리보기에 잘리지 않게, 예시를 위쪽에 두고 아래 공간을 남긴다.
  stageAlign: "start",
  stageMinHeight: "17rem",
  controls: [
    buttonControl("variant", "버튼 스타일", VARIANT_LABEL.values, "outlined"),
    buttonControl("size", "버튼 크기", SIZE_LABEL.values, "m"),
    ...contractControls(contract.dropdownMenu, {
      material: MATERIAL_LABEL,
      depth: DEPTH_LABEL,
      presentation: PRESENTATION_LABEL,
    }),
    { kind: "flag", name: "open", label: "열어 두기", group: "보기" },
  ],
  scenes: [
    { id: "base", label: "눌러서 열기", spread: null, values: {} },
    { id: "open", label: "열린 모습", spread: null, values: { open: true } },
    {
      id: "plain",
      label: "플레인 버튼",
      spread: null,
      values: { variant: "plain", open: true },
    },
  ],
};
