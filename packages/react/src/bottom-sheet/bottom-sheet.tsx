import type { Contract } from "@haekii-studio/ui/contract";
import { useCallback, type DialogHTMLAttributes, type ReactNode, type Ref } from "react";
import { attachSheetGestures } from "@haekii-studio/ui/core/sheet-gestures";

type BottomSheetContract = Contract["bottomSheet"];

/** 바텀 시트 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface BottomSheetProps extends DialogHTMLAttributes<HTMLDialogElement> {
  /** 여는 버튼이 commandfor로 가리킬 id */
  id: string;
  /**
   * 뒤 막의 모양. transparent는 뒤를 어둡게 가리지 않되 바깥 누르기로 닫고 뒤 클릭을 막는다
   * @default "dimmed"
   */
  backdrop?: BottomSheetContract["backdrop"];
  /** 면의 재질. 어두운 백드롭에서는 기본 불투명(solid)을, 투명 백드롭·비모달에서는 테마 재질을 따른다 */
  material?: BottomSheetContract["material"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: BottomSheetContract["depth"];
  /** 뒤 화면을 함께 쓰는 비모달 시트. show()로 열고 백드롭으로는 닫히지 않는다 */
  nonModal?: boolean;
  /** 시트 이름(aria-label) */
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
 * 바텀 시트. 진짜 `<dialog class="hkui-bottom-sheet">`를 그린다.
 * 모달은 command="show-modal" commandfor={id}나 showModal()로 열고, 비모달은 ref로 show()를 부른다.
 * 높이는 내용만큼이고, 화면 상한을 넘으면 본문만 안에서 스크롤된다.
 * 시트를 아래로 끌어 닫을 수 있고, 비모달 시트는 Esc로도 닫힌다.
 */
export function BottomSheet({
  id,
  backdrop,
  material,
  depth,
  nonModal = false,
  label,
  className,
  children,
  ref,
  ...rest
}: BottomSheetProps) {
  const elementRef = useCallback(
    (element: HTMLDialogElement | null) => {
      assignRef(ref, element);
      if (!element) return;
      const detach = attachSheetGestures(element);
      // 요소가 빠지면 React가 이 정리 함수를 부른다(React 19 ref 정리).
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
      className={className ? `hkui-bottom-sheet ${className}` : "hkui-bottom-sheet"}
      data-backdrop={backdrop}
      data-material={material}
      data-depth={depth}
      // React가 아직 모르는 속성이라 소문자 그대로 넘긴다. 비모달은 백드롭이 없어 눌러도 닫히지 않게 한다.
      {...{ closedby: nonModal ? "none" : "any" }}
      aria-label={label}
    >
      <div className="hkui-bottom-sheet-body">{children}</div>
    </dialog>
  );
}
