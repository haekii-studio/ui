import { attachPopoverScrollDismiss } from "@haekii-studio/ui/core/overlay-dismiss";
import type { Contract } from "@haekii-studio/ui/contract";
import { useCallback, type HTMLAttributes, type ReactNode, type Ref } from "react";

type PopoverContract = Contract["popover"];

/** 팝오버 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface PopoverProps extends Omit<HTMLAttributes<HTMLDivElement>, "popover"> {
  /** 여는 버튼이 popoverTarget으로 가리킬 id */
  id: string;
  /** 면의 이름(aria-label) */
  label: string;
  /**
   * 기준 버튼 대비 열리는 방향. 화면이 좁으면 반대쪽으로 뒤집는다
   * @default "bottom"
   */
  placement?: PopoverContract["placement"];
  /** 면의 재질. 생략하면 테마 재질을 따른다 */
  material?: PopoverContract["material"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: PopoverContract["depth"];
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

/** 바깥에서 받은 ref에 요소를 넘긴다. 함수 ref와 객체 ref를 모두 받는다. */
function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

/**
 * 팝오버. 브라우저 popover 면(`<div class="hkui-popover" popover>`)을 그린다.
 * 여는 버튼에 popoverTarget={id}를 주면 열고 닫기·바깥 누르기·Esc 닫기를 브라우저가 맡고,
 * 열려 있는 동안 바깥이 스크롤되면 자동으로 닫힌다.
 */
export function Popover({
  id,
  label,
  placement,
  material,
  depth,
  className,
  children,
  ref,
  ...rest
}: PopoverProps) {
  const elementRef = useCallback(
    (element: HTMLDivElement | null) => {
      assignRef(ref, element);
      if (!element) return;
      const detach = attachPopoverScrollDismiss(element);
      return () => {
        detach();
        assignRef(ref, null);
      };
    },
    [ref],
  );
  return (
    <div
      {...rest}
      ref={elementRef}
      id={id}
      className={className ? `hkui-popover ${className}` : "hkui-popover"}
      popover="auto"
      data-placement={placement}
      data-material={material}
      data-depth={depth}
      aria-label={label}
    >
      {children}
    </div>
  );
}
