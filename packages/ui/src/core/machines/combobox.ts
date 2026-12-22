// 콤보박스 · 입력하며 목록에서 고르는 칸. 상태 기계는 @zag-js/combobox이고, 여기서는 React·Angular 구현이 함께 쓸
// 기본값과 목록 도우미만 더한다. 어댑터는 machine·connect를 자기 프레임워크 바인딩으로 돌린다.
import { collection } from "@zag-js/combobox";

export {
  anatomy,
  collection,
  connect,
  machine,
  type Api,
  type CollectionItem,
  type CollectionOptions,
  type HighlightChangeDetails,
  type InputValueChangeDetails,
  type ItemProps,
  type ItemState,
  type Machine,
  type OpenChangeDetails,
  type PositioningOptions,
  type Props,
  type Service,
  type ValueChangeDetails,
} from "@zag-js/combobox";

/** 콤보박스 목록 항목 하나. */
export interface ComboboxItem {
  value: string;
  label: string;
  disabled?: boolean;
}

/** zag 콤보박스 목록 모음. */
export type ComboboxCollection<T extends ComboboxItem = ComboboxItem> = ReturnType<
  typeof collection<T>
>;

/** React·Angular 구현이 함께 쓰는 콤보박스 기본값. 칸을 누르면 목록이 열리고, 목록은 칸 아래에 칸과 같은 폭으로 붙는다. */
export const COMBOBOX_DEFAULTS = {
  openOnClick: true,
  positioning: { placement: "bottom-start", gutter: 4, sameWidth: true, strategy: "fixed" },
} as const;

/** 입력한 글자로 목록을 좁힌다. 대소문자를 가리지 않고 이름 어디든 들어 있으면 남긴다. 비우면 전부 돌려준다. */
export function filterComboboxItems<T extends ComboboxItem>(
  items: readonly T[],
  query: string,
): T[] {
  const needle = query.trim().toLowerCase();
  return needle ? items.filter((item) => item.label.toLowerCase().includes(needle)) : [...items];
}

/** 항목 목록을 zag 목록 모음으로 감싼다. 값·이름·비활성 읽는 법을 React·Angular에서 하나로 맞춘다. */
export function createComboboxCollection<T extends ComboboxItem>(
  items: readonly T[],
): ComboboxCollection<T> {
  return collection<T>({
    items: [...items],
    itemToValue: (item) => item.value,
    itemToString: (item) => item.label,
    isItemDisabled: (item) => Boolean(item.disabled),
  });
}
