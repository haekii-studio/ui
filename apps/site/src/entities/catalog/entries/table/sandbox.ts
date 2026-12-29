// 표 작업대. 크기·줄무늬·머리 줄 고정은 디자인 시스템 계약(CSS 머리말)에서 조작을 만들고,
// 여기서는 이름표, 정렬·선택 행·요약 줄 켜기, 예시 데이터, 프리셋만 적는다.
import contract, { type Contract } from "@haekii-studio/ui/contract";
import { SIZE_LABEL } from "../../model/labels";
import { contractControls, type SandboxSpec } from "../../model/sandbox";

/** 표 예시 하나의 값. 조작 이름과 같다. */
export interface TableValues {
  size: Contract["table"]["size"];
  layout: Contract["table"]["layout"];
  resizable: boolean;
  striped: boolean;
  stickyHeader: boolean;
  /** 프로젝트·진행률 열에 정렬 버튼을 둔다 */
  sortable: boolean;
  /** 둘째 행을 고른 행으로 둔다 */
  selected: boolean;
  /** 진행률 평균을 요약 줄로 둔다 */
  footer: boolean;
  /** 좁은 칸(개요 카드·변형 표)에 맞춰 제목·상태 열을 빼고 행을 줄인다. 조작에는 없다 */
  compact?: boolean;
}

/** 열 하나. end 정렬 열은 숫자라 끝을 맞춘다. */
interface TableColumn {
  key: "name" | "status" | "progress";
  label: string;
  align?: "end";
}

interface TableRow {
  name: string;
  status: string;
  progress: number;
}

const COLUMNS: readonly TableColumn[] = [
  { key: "name", label: "프로젝트" },
  { key: "status", label: "상태" },
  { key: "progress", label: "진행률", align: "end" },
];

// 프로젝트 이름순으로 둔다. 정렬 예시의 오름차순 표시와 맞는다.
const ROWS: readonly TableRow[] = [
  { name: "디자인 시스템", status: "진행 중", progress: 85 },
  { name: "문서 개편", status: "검토 중", progress: 60 },
  { name: "분기 보고서", status: "완료", progress: 100 },
  { name: "일정 관리", status: "대기", progress: 10 },
];

// 머리 줄 고정 예시는 상자 안에서 스크롤할 만큼 행을 더 둔다.
const MORE_ROWS: readonly TableRow[] = [
  { name: "접근성 점검", status: "검토 중", progress: 70 },
  { name: "온보딩 안내", status: "완료", progress: 100 },
  { name: "회의록 정리", status: "진행 중", progress: 40 },
  { name: "릴리스 노트", status: "대기", progress: 0 },
];

/** 예시 문구. React·Angular 구현의 미리보기와 코드가 같은 표를 쓴다. */
export const TABLE_TEXT = {
  caption: "프로젝트 목록",
  footer: "평균",
  /** 머리 줄 고정 예시의 스크롤 상자 높이 */
  scrollHeight: "12rem",
} as const;

/** 예시 하나에 놓을 열과 행. 셀 글은 표시할 문자열로 바꿔 돌려준다. */
export function tableData(item: TableValues) {
  const columns = item.compact ? COLUMNS.filter((column) => column.key !== "status") : [...COLUMNS];
  const rows = item.compact ? ROWS.slice(0, 3) : item.stickyHeader ? [...ROWS, ...MORE_ROWS] : ROWS;
  const average = Math.round(rows.reduce((sum, row) => sum + row.progress, 0) / rows.length);
  return {
    caption: item.compact ? null : TABLE_TEXT.caption,
    columns,
    rows: rows.map((row, index) => ({
      selected: item.selected && index === 1,
      cells: columns.map((column) =>
        column.key === "progress" ? `${row.progress}%` : row[column.key],
      ),
    })),
    footer: item.footer
      ? columns.map((column, index) =>
          index === 0 ? TABLE_TEXT.footer : column.key === "progress" ? `${average}%` : "",
        )
      : null,
    /** 정렬 버튼을 둘 열 key와, 지금 오름차순으로 정렬된 열 key */
    sortable: item.sortable ? ["name", "progress"] : [],
    sorted: item.sortable ? "name" : null,
  };
}

export const TABLE_SANDBOX: SandboxSpec = {
  slug: "table",
  stageWidth: "fill",
  controls: [
    ...contractControls(contract.table, {
      size: SIZE_LABEL,
      layout: { label: "열 폭", values: { auto: "자동", fixed: "고정" } },
      resizable: { label: "열 폭 조절", group: "동작" },
      striped: { label: "줄무늬", group: "모양" },
      stickyHeader: { label: "머리 줄 고정", group: "동작" },
    }),
    { kind: "flag", name: "sortable", label: "정렬", group: "동작" },
    { kind: "flag", name: "selected", label: "선택 행", group: "상태" },
    { kind: "flag", name: "footer", label: "요약 줄", group: "내용" },
  ],
  scenes: [
    { id: "base", label: "기본", spread: null, values: {} },
    {
      id: "compact",
      label: "좁은 칸",
      spread: null,
      values: { size: "s", striped: true, compact: true },
    },
    { id: "sizes", label: "크기 비교", spread: "size", values: {} },
  ],
};
