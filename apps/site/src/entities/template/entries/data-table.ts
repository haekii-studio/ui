import type { TemplateEntry } from "../model/types";

export const DATA_TABLE_TEMPLATE: TemplateEntry = {
  slug: "data/table",
  previewHref: "/templates/preview/data/table/",
  group: "data",
  label: "데이터 테이블",
  name: "데이터 테이블 (Data Table)",
  summary:
    "프로젝트 과제를 검색·필터·정렬·다중 선택으로 다루는 고밀도 표 화면입니다. 압축 팝오버 바, 인라인 필터 바, 표 밀도, 일괄 작업 바를 조합해 공간 예산과 스캔 효율을 비교합니다.",
  scenes: [
    {
      id: "compact",
      label: "압축 팝오버 바",
      summary:
        "필터 조건을 팝오버 버튼 안에 접어 두고 활성 조건만 칩으로 노출해 표 면적을 최대로 남깁니다.",
    },
    {
      id: "inline",
      label: "인라인 필터 바",
      summary: "검색·상태·우선순위·정렬 조작을 한 줄에 펼쳐 자주 바꾸는 조건을 한 번에 확인합니다.",
    },
  ],
  controls: [
    {
      id: "toolbar",
      label: "툴바 방식",
      default: "compact",
      options: [
        { value: "compact", label: "압축 팝오버 바" },
        { value: "inline", label: "인라인 필터 바" },
      ],
    },
    {
      id: "density",
      label: "표 밀도",
      default: "m",
      options: [
        { value: "m", label: "보통 · m" },
        { value: "s", label: "고밀도 · s" },
      ],
    },
    {
      id: "selection",
      label: "행 선택",
      default: "on",
      options: [
        { value: "on", label: "다중 선택" },
        { value: "off", label: "단순 보기" },
      ],
    },
  ],
  whenToUse: [
    "동일한 속성(상태·우선순위·담당자·수정일)을 기준으로 여러 과제를 견주어 읽어야 할 때",
    "검색·필터·정렬과 함께 여러 행을 한꺼번에 완료 처리하거나 삭제하는 업무가 잦을 때",
    "한 화면 안에 많은 행을 안정적인 줄 간격으로 배치하고 싶은 운영·관리 화면일 때",
  ],
  whenNotToUse: [
    "항목마다 대표 이미지나 긴 요약 문단이 핵심인 갤러리·탐색 화면인 경우",
    "열이 하나뿐이고 단순한 최근 항목 목록이나 활동 피드를 보여 주는 경우",
    "목록과 본문 상세를 동시에 오가며 답글·검토를 이어 가야 하는 수신함 흐름인 경우",
  ],
  alternatives: [
    {
      name: "목록-상세 (Inbox & Split View)",
      reason: "항목을 누를 때마다 페이지 이동 없이 옆 패널에서 본문과 답글을 처리할 때 알맞습니다.",
    },
    {
      name: "카드 격자 (Card)",
      reason: "각 항목의 시각 미리보기와 설명을 넓게 보여 줘야 비교가 쉬울 때 씁니다.",
    },
  ],
  responsiveRules: [
    {
      area: "툴바",
      desktop:
        "압축형은 필터 팝오버·칩과 검색·정렬을 한 줄 양끝에, 인라인형은 4개 조작을 가로 1줄에 배치",
      mobile: "조작 요소가 겹치지 않도록 자동 줄바꿈되고 검색 입력이 상단 전체 폭을 우선 차지",
    },
    {
      area: "일괄 작업 바",
      desktop:
        "행을 선택하면 툴바 자리를 그대로 바꿔 화면 높이가 출렁이지 않고 선택 수와 동작을 노출",
      mobile: "좁은 폭에서는 선택 개수 아래 동작 버튼이 자연스럽게 줄을 바꿔 터치 영역을 확보",
    },
    {
      area: "표 스크롤",
      desktop: "전체 열이 한눈에 정렬되고 수정일은 끝 정렬과 같은 폭 숫자로 세로 줄이 맞음",
      mobile: "표 감싸개만 가로 스크롤되어 바깥 페이지 폭이 무너지지 않으며 키보드 초점을 지원",
    },
    {
      area: "머리 줄과 밀도",
      desktop: "보통 밀도와 고밀도를 전환해 한 화면에 보이는 행 수를 조절하고 머리 줄을 위에 고정",
      mobile: "고정 머리 줄을 유지한 채 제목·배지 줄바꿈이 깨지지 않도록 최소 열 폭을 보장",
    },
  ],
  visualRules: [
    {
      kind: "do",
      title: "바 높이 대비 S 크기 컨트롤 사용",
      detail:
        "48~56px 높이의 툴바 안에서는 S 크기 버튼·검색·셀렉트를 써서 위아래 호흡 여백이 고르게 남게 합니다.",
    },
    {
      kind: "do",
      title: "날짜·식별자는 끝 정렬과 고정 폭 숫자",
      detail:
        "수정일과 과제 번호에 고정 폭 숫자를 적용해 행을 내려 읽을 때 자릿수가 깔끔하게 맞도록 합니다.",
    },
    {
      kind: "do",
      title: "필터 결과 0건은 빈 상태로 명확히 안내",
      detail:
        "조건과 맞는 행이 없을 때 빈 표 대신 이유와 필터 초기화 버튼을 함께 제공해 막다른 화면을 피합니다.",
    },
    {
      kind: "avoid",
      title: "표 바깥과 툴바·행에 테두리를 중복으로 쌓기",
      detail: "바탕 위 행 구분선 하나만으로 경계를 소유하고 불필요한 상자 중첩을 피합니다.",
    },
    {
      kind: "avoid",
      title: "모든 열을 강한 채움 배지로 칠하기",
      detail:
        "상태 배지에만 의미 색을 쓰고 우선순위는 작은 점과 차분한 글자로 구분해 시선이 흩어지지 않게 합니다.",
    },
  ],
  components: [
    "table",
    "button",
    "text-field",
    "select",
    "popover",
    "checkbox",
    "badge",
    "avatar",
    "empty-state",
    "divider",
  ],
  code: {
    react: `import {
  Avatar,
  Badge,
  Button,
  Checkbox,
  Popover,
  Select,
  Table,
  TableSortButton,
  TextField,
} from "@haekii-studio/ui-react";

export function ProjectTaskTable() {
  return (
    <section className="dt-page">
      <header className="dt-header">
        <div>
          <h1>프로젝트 과제 목록</h1>
          <Badge color="neutral" size="s">8건</Badge>
        </div>
        <Button color="brand" variant="accent" size="s">새 과제</Button>
      </header>

      <div className="dt-toolbar">
        <Button variant="outlined" size="s" withCaret popoverTarget="task-filters">
          필터
        </Button>
        <Popover id="task-filters" placement="bottom" label="필터 조건">
          <fieldset>
            <legend>상태</legend>
            <label><Checkbox size="s" value="in-progress" /> 진행 중</label>
            <label><Checkbox size="s" value="review" /> 검토</label>
            <label><Checkbox size="s" value="done" /> 완료</label>
          </fieldset>
        </Popover>

        <div className="dt-toolbar-end">
          <TextField type="search" size="s" aria-label="과제 검색" placeholder="과제·담당자 검색" />
          <Select size="s" aria-label="정렬 기준" defaultValue="id-asc">
            <option value="id-asc">ID 오름차순</option>
            <option value="updated-desc">최근 수정순</option>
            <option value="status">상태순</option>
          </Select>
        </div>
      </div>

      <Table size="m" stickyHeader scrollLabel="프로젝트 과제 목록 표">
        <thead>
          <tr>
            <th scope="col"><Checkbox size="s" aria-label="전체 선택" /></th>
            <th scope="col" aria-sort="ascending">
              <TableSortButton onClick={() => {}}>ID</TableSortButton>
            </th>
            <th scope="col">제목</th>
            <th scope="col">상태</th>
            <th scope="col">담당자</th>
            <th scope="col" data-align="end">수정일</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><Checkbox size="s" aria-label="TSK-101 선택" /></td>
            <td>TSK-101</td>
            <td>온보딩 빈 상태 문구 정리</td>
            <td><Badge color="brand" size="s">진행 중</Badge></td>
            <td>
              <Avatar size="xs" color="brand" initials="서연" aria-hidden="true" />
              김서연
            </td>
            <td data-align="end">2026-12-18</td>
          </tr>
        </tbody>
      </Table>
    </section>
  );
}`,
    angular: `<section class="dt-page">
  <header class="dt-header">
    <div>
      <h1>프로젝트 과제 목록</h1>
      <span hkuiBadge color="neutral" size="s">8건</span>
    </div>
    <button hkuiButton type="button" color="brand" variant="accent" size="s">새 과제</button>
  </header>

  <div class="dt-toolbar">
    <button hkuiButton type="button" variant="outlined" size="s" [withCaret]="true" popovertarget="task-filters">
      필터
    </button>
    <div id="task-filters" hkuiPopover placement="bottom" aria-label="필터 조건">
      <fieldset>
        <legend>상태</legend>
        <label><input hkuiCheckbox type="checkbox" size="s" value="in-progress" /> 진행 중</label>
        <label><input hkuiCheckbox type="checkbox" size="s" value="review" /> 검토</label>
        <label><input hkuiCheckbox type="checkbox" size="s" value="done" /> 완료</label>
      </fieldset>
    </div>

    <div class="dt-toolbar-end">
      <input hkuiTextField size="s" type="search" aria-label="과제 검색" placeholder="과제·담당자 검색" />
      <select hkuiSelect size="s" aria-label="정렬 기준">
        <option value="id-asc">ID 오름차순</option>
        <option value="updated-desc">최근 수정순</option>
        <option value="status">상태순</option>
      </select>
    </div>
  </div>

  <div class="hkui-table-scroll" tabindex="0" role="region" aria-label="프로젝트 과제 목록 표">
    <table hkuiTable size="m" [stickyHeader]="true">
      <thead>
        <tr>
          <th scope="col"><input hkuiCheckbox type="checkbox" size="s" aria-label="전체 선택" /></th>
          <th scope="col" aria-sort="ascending"><button type="button" class="hkui-table-sort">ID</button></th>
          <th scope="col">제목</th>
          <th scope="col">상태</th>
          <th scope="col">담당자</th>
          <th scope="col" data-align="end">수정일</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><input hkuiCheckbox type="checkbox" size="s" aria-label="TSK-101 선택" /></td>
          <td>TSK-101</td>
          <td>온보딩 빈 상태 문구 정리</td>
          <td><span hkuiBadge color="brand" size="s">진행 중</span></td>
          <td>
            <span hkuiAvatar size="xs" color="brand" aria-hidden="true">서연</span>
            김서연
          </td>
          <td data-align="end">2026-12-18</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>`,
  },
};
