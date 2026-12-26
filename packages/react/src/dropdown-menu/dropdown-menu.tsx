import {
  applySheetPositionerProps,
  attachPopupSheetGestures,
  isNarrowViewport,
  resolvePresentation,
  subscribeNarrowViewport,
} from "@haekii-studio/ui/core/adaptive-presentation";
import {
  connect,
  DROPDOWN_MENU_DEFAULTS,
  DROPDOWN_MENU_POSITIONING,
  machine,
} from "@haekii-studio/ui/core/dropdown-menu";
import { attachOutsideScrollDismiss } from "@haekii-studio/ui/core/overlay-dismiss";
import type { Contract } from "@haekii-studio/ui/contract";
import { normalizeProps, useMachine } from "@zag-js/react";
import { useEffect, useId, useRef, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useThemePortal } from "../shared/theme-portal.js";

type ButtonContract = Contract["button"];

const subscribeNarrow = (callback: () => void) => subscribeNarrowViewport(() => callback());

/** 메뉴 항목 하나. 구분선은 "separator"로 적는다. */
export interface DropdownMenuItem {
  value: string;
  label: string;
  /** 삭제처럼 되돌리기 어려운 동작이면 "danger" */
  color?: "danger";
  disabled?: boolean;
  /** 항목 앞 아이콘. 꾸밈이라 aria-hidden으로 둔다 */
  icon?: ReactNode;
  /** 항목 뒤에 보일 단축키 안내(예: "⌘S"). 실제 키 연결은 쓰는 쪽이 맡는다 */
  shortcut?: string;
}

/** 드롭다운 메뉴 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface DropdownMenuProps {
  /** 여는 버튼의 텍스트 */
  label: string;
  /** 메뉴 항목. 구분선 자리에는 "separator"를 둔다 */
  items: (DropdownMenuItem | "separator")[];
  /** 항목을 고를 때. 고른 항목의 값을 받는다 */
  onSelect?: (value: string) => void;
  /**
   * 여는 버튼의 스타일
   * @default "outlined"
   */
  variant?: ButtonContract["variant"];
  /**
   * 여는 버튼의 크기
   * @default "m"
   */
  size?: ButtonContract["size"];
  /** 메뉴 면의 재질. 생략하면 테마 재질을 따른다 */
  material?: Contract["dropdownMenu"]["material"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: Contract["dropdownMenu"]["depth"];
  /**
   * 표시 방식. auto는 좁은 화면(<= 767px)에서 하단 시트로 바뀐다
   * @default "auto"
   */
  presentation?: Contract["dropdownMenu"]["presentation"];
  /** 처음에 열어 둔다 */
  defaultOpen?: boolean;
}

/**
 * 드롭다운 메뉴. 버튼을 누르면 펼쳐지는 동작 목록이다. 열고 닫기·위치 계산·방향키 이동·글자로 찾기·ARIA 연결은
 * `@haekii-studio/ui`의 Zag.js 메뉴 기계가 맡고, 생김새는 디자인 시스템 CSS(.hkui-dropdown-menu)가 맡는다.
 * 여는 버튼은 버튼 CSS를 그대로 쓴다. 메뉴 면은 문서 끝(부분 영역 테마 안이면 그 영역 끝)에 띄워 그린다.
 */
export function DropdownMenu({
  label,
  items,
  onSelect,
  variant = "outlined",
  size,
  material,
  depth,
  presentation,
  defaultOpen,
}: DropdownMenuProps) {
  const id = useId();
  const positionerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const narrow = useSyncExternalStore(subscribeNarrow, isNarrowViewport, () => false);
  const isSheet = resolvePresentation(presentation, narrow) === "sheet";

  const service = useMachine(machine, {
    ...DROPDOWN_MENU_DEFAULTS,
    positioning: isSheet
      ? { ...DROPDOWN_MENU_POSITIONING, applyStyles: false, listeners: false }
      : DROPDOWN_MENU_POSITIONING,
    id,
    defaultOpen,
    onSelect: ({ value }) => onSelect?.(value),
  });
  const api = connect(service, normalizeProps);
  // 부분 영역 테마([data-hkui-theme]) 안에 있으면 메뉴 면을 그 영역 안에 그려 테마 재질을 물려받게 한다.
  const { ref: anchorRef, mounted, container } = useThemePortal();

  const isOpen = api.open;
  useEffect(() => {
    if (!isOpen) return;
    if (isSheet) {
      const positioner = positionerRef.current;
      const content = contentRef.current;
      if (!positioner || !content) return;
      return attachPopupSheetGestures(positioner, content, () => service.send({ type: "CLOSE" }));
    }
    return attachOutsideScrollDismiss(
      () => contentRef.current,
      () => service.send({ type: "CLOSE" }),
    );
  }, [isOpen, isSheet, service]);

  const positionerProps = applySheetPositionerProps(
    api.getPositionerProps() as Record<string, unknown>,
    isSheet,
    isOpen,
    { lockScroll: true },
  );

  const menu = (
    <div {...positionerProps} ref={positionerRef} className="hkui-dropdown-menu-positioner">
      <div
        {...api.getContentProps()}
        ref={contentRef}
        className="hkui-dropdown-menu-content"
        data-material={material}
        data-depth={depth}
      >
        {items.map((item, index) =>
          item === "separator" ? (
            <div
              key={`separator-${index}`}
              {...api.getSeparatorProps()}
              className="hkui-dropdown-menu-separator"
            />
          ) : (
            <div
              key={item.value}
              {...api.getItemProps({ value: item.value, disabled: item.disabled })}
              className="hkui-dropdown-menu-item"
              data-color={item.color}
            >
              {item.icon !== undefined || item.shortcut ? (
                <>
                  {item.icon !== undefined && (
                    <span className="hkui-dropdown-menu-icon" aria-hidden="true">
                      {item.icon}
                    </span>
                  )}
                  <span className="hkui-dropdown-menu-label">{item.label}</span>
                  {item.shortcut && (
                    <span className="hkui-dropdown-menu-shortcut">{item.shortcut}</span>
                  )}
                </>
              ) : (
                item.label
              )}
            </div>
          ),
        )}
      </div>
    </div>
  );

  return (
    <div ref={anchorRef} className="hkui-dropdown-menu">
      <button
        {...api.getTriggerProps()}
        className="hkui-button"
        data-variant={variant}
        data-size={size}
      >
        {label}
      </button>
      {mounted && createPortal(menu, container ?? document.body)}
    </div>
  );
}
