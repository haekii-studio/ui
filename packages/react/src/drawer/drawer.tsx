import { attachDialogDismiss } from "@haekii-studio/ui/core/overlay-dismiss";
import type { Contract } from "@haekii-studio/ui/contract";
import { useCallback, type DialogHTMLAttributes, type ReactNode, type Ref } from "react";

type DrawerContract = Contract["drawer"];

/** 드로어 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface DrawerProps extends DialogHTMLAttributes<HTMLDialogElement> {
  /** 여는 버튼이 commandfor로 가리킬 id */
  id: string;
  /**
   * 밀려 나오는 가장자리(글 방향 기준)
   * @default "end"
   */
  placement?: DrawerContract["placement"];
  /** 면의 재질. 생략하면 불투명(solid)을 쓰고, 지정할 때만 재질을 입힌다 */
  material?: DrawerContract["material"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: DrawerContract["depth"];
  /** 패널 이름(aria-label) */
  label: string;
  children?: ReactNode;
  ref?: Ref<HTMLDialogElement>;
}

/** 바깥에서 받은 ref에 요소를 넘긴다. 함수 ref와 객체 ref를 모두 받는다. */
function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === "function") ref(value);
  else if (ref) ref.current = value;
}

/**
 * 드로어. 진짜 모달 `<dialog class="hkui-drawer">`를 그린다.
 * 여는 버튼에 command="show-modal" commandfor={id}를 주거나 ref로 showModal()을 부른다.
 * 초점 가두기·뒤 화면 비활성·Esc 닫기는 브라우저 dialog가 맡고, 가림막 누르기 닫기는 공용 폴백으로 모든 브라우저에서 같게 동작한다.
 */
export function Drawer({
  id,
  placement,
  material,
  depth,
  label,
  className,
  children,
  ref,
  ...rest
}: DrawerProps) {
  const elementRef = useCallback(
    (element: HTMLDialogElement | null) => {
      assignRef(ref, element);
      if (!element) return;
      const detach = attachDialogDismiss(element);
      return () => {
        detach();
        assignRef(ref, null);
      };
    },
    [ref],
  );
  return (
    <dialog
      {...rest}
      ref={elementRef}
      id={id}
      className={className ? `hkui-drawer ${className}` : "hkui-drawer"}
      data-placement={placement}
      data-material={material}
      data-depth={depth}
      // React가 아직 모르는 속성이라 소문자 그대로 넘긴다. 가림막을 눌러도 닫히게 한다.
      {...{ closedby: "any" }}
      aria-label={label}
    >
      {children}
    </dialog>
  );
}
