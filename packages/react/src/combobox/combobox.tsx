import {
  applySheetPositionerProps,
  attachPopupSheetGestures,
  isNarrowViewport,
  resolvePresentation,
  subscribeNarrowViewport,
} from "@haekii-studio/ui/core/adaptive-presentation";
import {
  COMBOBOX_DEFAULTS,
  connect,
  createComboboxCollection,
  filterComboboxItems,
  machine,
} from "@haekii-studio/ui/core/combobox";
import type { Contract } from "@haekii-studio/ui/contract";
import { normalizeProps, useMachine } from "@zag-js/react";
import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useFieldControl } from "../field/field.js";

type ComboboxContract = Contract["combobox"];

const subscribeNarrow = (callback: () => void) => subscribeNarrowViewport(() => callback());

/** 보기 하나. */
export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/** 콤보박스 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface ComboboxProps {
  /** 보기 목록 */
  options: ComboboxOption[];
  /** 입력의 이름(aria-label). 폼 필드(Field) 안에서는 필드 라벨이 이름이 된다 */
  label?: string;
  /** 고른 값. 주면 바깥에서 다루고(제어), 없으면 컴포넌트가 기억한다 */
  value?: string | null;
  /** 처음 고른 값 */
  defaultValue?: string | null;
  /** 고른 값이 바뀔 때 */
  onValueChange?: (value: string | null) => void;
  /** 입력이 비었을 때 보일 플레이스홀더 */
  placeholder?: string;
  /** 폼으로 제출할 때의 이름 */
  name?: string;
  /** 입력 칸의 id. 폼 필드 안에서는 필드가 준다 */
  id?: string;
  /**
   * 스타일
   * @default "outlined"
   */
  variant?: ComboboxContract["variant"];
  /**
   * 크기
   * @default "m"
   */
  size?: ComboboxContract["size"];
  /** 목록 면의 재질. 생략하면 테마 재질을 따른다 */
  material?: ComboboxContract["material"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: ComboboxContract["depth"];
  /**
   * 목록 표시 방식. auto는 좁은 화면(<= 767px)에서 하단 시트로 바뀐다
   * @default "auto"
   */
  presentation?: ComboboxContract["presentation"];
  /** 오류 상태(aria-invalid · data-invalid). 무엇이 틀렸는지는 글로 함께 알린다 */
  invalid?: boolean;
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  warning?: boolean;
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  valid?: boolean;
  /** 필수 입력(required · data-required) */
  required?: boolean;
  /** 비활성 */
  disabled?: boolean;
  /** 바깥에서 더할 클래스 */
  className?: string;
}

/**
 * 콤보박스. 입력하며 목록을 좁혀 고르는 자동완성이다. 디자인 시스템 마크업(.hkui-combobox)을 그리고,
 * 키보드 이동·강조·열고 닫기·ARIA 연결은 `@haekii-studio/ui`의 Zag.js 콤보박스 기계가, 생김새는 디자인 시스템 CSS가 맡는다.
 * 폼 필드(Field) 안에 두면 라벨·도움말·오류·필수·비활성이 저절로 이어진다. 폼 이름이 있으면 고른 값을 숨은 입력으로 제출한다.
 */
export function Combobox({
  options,
  label,
  value,
  defaultValue,
  onValueChange,
  placeholder,
  name,
  id: ownId,
  variant,
  size,
  material,
  depth,
  presentation,
  invalid,
  warning,
  valid,
  required,
  disabled,
  className,
}: ComboboxProps) {
  const id = useId();
  const field = useFieldControl({ id: ownId, required, disabled }, invalid, { warning, valid });
  const isDisabled = Boolean(field.disabled);
  const positionerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLUListElement>(null);
  const narrow = useSyncExternalStore(subscribeNarrow, isNarrowViewport, () => false);
  const isSheet = resolvePresentation(presentation, narrow) === "sheet";

  // 입력한 글자로 목록을 좁힌다. 비면 전부 보인다.
  const [query, setQuery] = useState("");
  const visible = useMemo(() => filterComboboxItems(options, query), [options, query]);
  const collection = useMemo(() => createComboboxCollection(visible), [visible]);

  const service = useMachine(machine, {
    ...COMBOBOX_DEFAULTS,
    positioning: isSheet
      ? { ...COMBOBOX_DEFAULTS.positioning, applyStyles: false, listeners: false }
      : COMBOBOX_DEFAULTS.positioning,
    id,
    collection,
    placeholder,
    disabled: isDisabled,
    ...(value !== undefined
      ? { value: value ? [value] : [] }
      : { defaultValue: defaultValue ? [defaultValue] : [] }),
    onInputValueChange: ({ inputValue }) => setQuery(inputValue),
    onValueChange: ({ value: next }) => onValueChange?.(next[0] ?? null),
  });
  const api = connect(service, normalizeProps);

  const isOpen = api.open;
  useEffect(() => {
    if (!isOpen || !isSheet) return;
    const positioner = positionerRef.current;
    const content = contentRef.current;
    if (!positioner || !content) return;
    return attachPopupSheetGestures(positioner, content, () => service.send({ type: "CLOSE" }), {
      dismissOnBackdrop: false,
    });
  }, [isOpen, isSheet, service]);

  const inputProps = api.getInputProps();
  const positionerProps = applySheetPositionerProps(
    api.getPositionerProps() as Record<string, unknown>,
    isSheet,
    isOpen,
  );

  return (
    <div
      {...api.getRootProps()}
      className={className ? `hkui-combobox ${className}` : "hkui-combobox"}
      data-variant={variant}
      data-size={size}
      data-depth={depth}
      data-invalid={field["aria-invalid"] ? "" : undefined}
      data-warning={field["data-warning"]}
      data-valid={field["data-valid"]}
      data-required={field.required ? "" : undefined}
    >
      <div {...api.getControlProps()} className="hkui-combobox-control">
        <input
          {...inputProps}
          id={field.id ?? inputProps.id}
          className="hkui-combobox-input"
          aria-label={label}
          aria-labelledby={undefined}
          aria-describedby={field["aria-describedby"]}
          aria-invalid={field["aria-invalid"]}
          aria-required={field.required ? true : undefined}
          required={field.required}
          disabled={isDisabled}
        />
        <button
          {...api.getTriggerProps()}
          className="hkui-combobox-trigger"
          aria-label={api.open ? "목록 닫기" : "목록 열기"}
        />
        {name && <input type="hidden" name={name} value={api.value[0] ?? ""} />}
      </div>
      {/* 목록을 뿌리 요소 안에 두어 크기 변수(--_height 등)를 그대로 물려받게 한다. */}
      <div {...positionerProps} ref={positionerRef} className="hkui-combobox-positioner">
        <ul
          {...api.getContentProps()}
          ref={contentRef}
          className="hkui-combobox-content"
          data-material={material}
        >
          {visible.length ? (
            visible.map((item) => (
              <li
                key={item.value}
                {...api.getItemProps({ item })}
                className="hkui-combobox-item"
                data-value={item.value}
              >
                {item.label}
              </li>
            ))
          ) : (
            <li className="hkui-combobox-empty" role="presentation">
              맞는 항목이 없습니다
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
