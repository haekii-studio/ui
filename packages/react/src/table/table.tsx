import type { Contract } from "@haekii-studio/ui/contract";
import { attachTableColumnResize } from "@haekii-studio/ui/core/table-resize";
import {
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
  type TableHTMLAttributes,
  useEffect,
  useRef,
} from "react";

type TableContract = Contract["table"];

/** 테이블 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface TableProps extends TableHTMLAttributes<HTMLTableElement> {
  /** 내부 table 요소 참조 */
  ref?: Ref<HTMLTableElement>;
  /**
   * 칸 여백과 글자 크기
   * @default "m"
   */
  size?: TableContract["size"];
  /**
   * 열 폭 계산 방식. fixed는 머리 칸에 지정한 비율을 지키고 셀 안 말줄임이 표를 늘리지 않게 한다
   * @default "auto"
   */
  layout?: TableContract["layout"];
  /** 열 머리 경계를 끌어 열 폭을 늘리거나 줄인다. 인접 열 합을 100%로 유지해 가로 스크롤을 막는다 */
  resizable?: boolean;
  /** 짝수 행에 연한 줄무늬 */
  striped?: boolean;
  /** 스크롤할 때 머리 줄을 위에 고정. 감싸는 상자에 maxHeight를 주면 상자 안에서 고정된다 */
  stickyHeader?: boolean;
  /** 감싸는 가로 스크롤 상자(.hkui-table-scroll)에 넘길 속성(style·tabIndex·aria-label 등) */
  scrollProps?: HTMLAttributes<HTMLDivElement>;
  children?: ReactNode;
}

/**
 * 테이블. 가로 스크롤 상자(.hkui-table-scroll) 안에 `<table class="hkui-table">`을 그린다.
 * 머리 칸·정렬(aria-sort)·행 선택은 표준 테이블 마크업(thead·th·tr)으로 children에 적는다.
 */
export function Table({
  ref,
  size,
  layout,
  resizable,
  striped,
  stickyHeader,
  scrollProps,
  className,
  children,
  ...rest
}: TableProps) {
  const internalRef = useRef<HTMLTableElement | null>(null);
  const { className: scrollClassName, ...scrollRest } = scrollProps ?? {};

  useEffect(() => {
    if (!resizable || !internalRef.current) return;
    return attachTableColumnResize(internalRef.current);
  }, [resizable]);

  const setTableRef = (node: HTMLTableElement | null) => {
    internalRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };

  return (
    <div
      {...scrollRest}
      className={scrollClassName ? `hkui-table-scroll ${scrollClassName}` : "hkui-table-scroll"}
    >
      <table
        {...rest}
        ref={setTableRef}
        className={className ? `hkui-table ${className}` : "hkui-table"}
        data-size={size}
        data-layout={layout}
        data-resizable={resizable ? "" : undefined}
        data-striped={striped ? "" : undefined}
        data-sticky-header={stickyHeader ? "" : undefined}
      >
        {children}
      </table>
    </div>
  );
}

/** 테이블 정렬 버튼 속성. */
export interface TableSortButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode;
}

/**
 * 테이블 머리 칸의 정렬 버튼(.hkui-table-sort). 정렬 상태는 버튼이 아니라 감싸는 th의 aria-sort로 알리고,
 * 그 값이 화살표 방향을 정한다.
 */
export function TableSortButton({ className, type = "button", ...rest }: TableSortButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      className={className ? `hkui-table-sort ${className}` : "hkui-table-sort"}
    />
  );
}
