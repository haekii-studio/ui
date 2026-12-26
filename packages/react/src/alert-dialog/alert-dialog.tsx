import type { Contract } from "@haekii-studio/ui/contract";
import type { DialogHTMLAttributes, ReactNode, Ref } from "react";

/** 얼럿 다이얼로그 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface AlertDialogProps extends DialogHTMLAttributes<HTMLDialogElement> {
  /** 여는 버튼이 commandfor로 가리킬 id */
  id: string;
  /** 창 이름(aria-label) */
  label: string;
  /** 설명 문단의 id(aria-describedby). 스크린 리더가 열자마자 질문과 설명을 함께 읽는다 */
  describedBy?: string;
  /** 면의 재질. 생략하면 불투명(solid)을 쓰고, 지정할 때만 재질을 입힌다 */
  material?: Contract["alertDialog"]["material"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: Contract["alertDialog"]["depth"];
  children?: ReactNode;
  ref?: Ref<HTMLDialogElement>;
}

/**
 * 얼럿 다이얼로그. 진짜 모달 `<dialog class="hkui-alert-dialog" role="alertdialog">`를 그린다.
 * Esc로만 닫히고 백드롭을 눌러서는 닫히지 않는다. 취소 버튼을 앞에 두면 열 때 처음 초점이 그리로 간다.
 */
export function AlertDialog({
  id,
  label,
  describedBy,
  material,
  depth,
  className,
  children,
  ...rest
}: AlertDialogProps) {
  return (
    <dialog
      {...rest}
      id={id}
      className={className ? `hkui-alert-dialog ${className}` : "hkui-alert-dialog"}
      role="alertdialog"
      data-material={material}
      data-depth={depth}
      // React가 아직 모르는 속성이라 소문자 그대로 넘긴다. 잘못 눌러 답 없이 닫히지 않게 한다.
      {...{ closedby: "closerequest" }}
      aria-label={label}
      aria-describedby={describedBy}
    >
      {children}
    </dialog>
  );
}
