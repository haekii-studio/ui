import type { TemplateEntry } from "../model/types";

export const WORKSPACE_INBOX_SPLIT_TEMPLATE: TemplateEntry = {
  slug: "workspace/inbox-split",
  previewHref: "/templates/preview/workspace/inbox-split/",
  group: "workspace",
  label: "목록-상세",
  name: "목록-상세 (Inbox & Split View)",
  summary:
    "목록 맥락을 유지한 채 항목을 빠르게 왕복하는 2단 Split, 우측 상세 Drawer, 모바일 단일 화면 푸시 전환을 실제 항목 선택과 답글 입력으로 확인합니다.",
  scenes: [
    {
      id: "split",
      label: "2단 분할 · Split",
      summary: "왼쪽 목록과 오른쪽 상세를 나란히 두어 연속 검토에 알맞은 구성입니다.",
    },
    {
      id: "drawer",
      label: "오버레이 드로어",
      summary: "전체 폭 목록 위에 오른쪽 상세 패널을 띄워 맥락을 보존하는 구성입니다.",
    },
  ],
  controls: [
    {
      id: "mode",
      label: "상세 열기 방식",
      default: "split",
      options: [
        { value: "split", label: "2단 분할 · Split" },
        { value: "drawer", label: "오버레이 드로어" },
      ],
    },
    {
      id: "ratio",
      label: "목록 폭",
      default: "balanced",
      when: { control: "mode", values: ["split"] },
      options: [
        { value: "narrow", label: "좁게 · 300px" },
        { value: "balanced", label: "균형 · 360px" },
        { value: "wide", label: "넓게 · 440px" },
      ],
    },
  ],
  whenToUse: [
    "알림함·검수 요청·문의 내역처럼 짧은 목록과 긴 본문을 연속으로 훑고 답글을 남길 때",
    "선택한 항목을 읽는 동안에도 앞뒤 항목의 상태와 읽지 않음 표시를 놓치지 않아야 할 때",
    "데스크톱의 빠른 왕복과 모바일의 집중형 상세 화면을 한 구조로 지원할 때",
  ],
  whenNotToUse: [
    "항목별 숫자 열을 여러 개 나란히 비교하거나 정렬해야 하는 표 작업",
    "상세 본문이 거의 없고 체크나 상태 토글만으로 끝나는 단순 목록",
    "독립된 단계를 따라 입력하고 제출하는 마법사 흐름",
  ],
  alternatives: [
    {
      name: "데이터 테이블 (Data Table)",
      reason: "열 단위 비교·정렬·다중 일괄 작업이 중심이라면 표 화면이 효율적입니다.",
    },
    {
      name: "업무 워크스페이스 (App Workspace)",
      reason: "요약 지표와 여러 섹션을 조망하는 진입 화면에는 대시보드형 앱 셸이 맞습니다.",
    },
  ],
  responsiveRules: [
    {
      area: "목록과 상세 배치",
      desktop: "분할 방식에서는 좌우 2단으로, 드로어 방식에서는 목록 위 우측 패널로 겹쳐 엽니다.",
      mobile: "단일 열로 목록을 먼저 보여 주고 항목을 누르면 상세 화면으로 전환합니다.",
    },
    {
      area: "뒤로 가기 탐색",
      desktop: "목록이 항상 보이거나 드로어 닫기 버튼·Esc로 바로 복귀합니다.",
      mobile: "상세 상단 바에 목록으로 돌아가는 뒤로 가기 버튼을 고정 배치합니다.",
    },
    {
      area: "답글 입력 영역",
      desktop: "상세 패널 하단에 고정해 본문이 길어도 스크롤 없이 바로 작성할 수 있습니다.",
      mobile: "하단 안전 영역을 확보해 가상 키보드 위에서도 답글 버튼이 가려지지 않습니다.",
    },
  ],
  visualRules: [
    {
      kind: "do",
      title: "바깥 높이를 화면에 맞추고 각 열만 따로 스크롤합니다",
      detail:
        "목록과 상세가 독립적으로 스크롤되면 다른 항목을 고를 때 상세 위치가 흔들리지 않습니다.",
    },
    {
      kind: "do",
      title: "경계선은 한쪽 열에만 한 번 긋습니다",
      detail: "목록 끝 변에 1px 구분선 하나만 두고 안쪽 항목은 여백과 바닥 구분선으로만 나눕니다.",
    },
    {
      kind: "do",
      title: "강조 채움 버튼은 답글 남기기 하나에만 씁니다",
      detail:
        "상세 상단의 완료·중요 토글은 테두리나 플레인으로 절제해 읽기 흐름을 방해하지 않습니다.",
    },
    {
      kind: "avoid",
      title: "목록 행마다 카드 테두리를 씌우지 않습니다",
      detail: "연속 항목에 박스 테두리를 반복하면 시선이 분절되어 읽지 않음 구분이 흐려집니다.",
    },
    {
      kind: "avoid",
      title: "검색 결과가 비었을 때 빈 흰 화면을 남기지 않습니다",
      detail: "빈 상태 안내와 필터 초기화 동작을 함께 제공해 다음 행동으로 바로 이어지게 합니다.",
    },
  ],
  components: ["button", "badge", "avatar", "text-field", "textarea", "divider", "empty-state"],
  code: {
    react: `import {
  Avatar,
  Badge,
  Button,
  Divider,
  EmptyState,
  TextField,
  Textarea,
} from "@haekii-studio/ui-react";
import { useState } from "react";

export function InboxSplitView() {
  const [reply, setReply] = useState("");
  const [query, setQuery] = useState("");

  return (
    <div className="inbox-shell" data-mode="split">
      <section className="inbox-list-pane" aria-label="요청 목록">
        <header className="inbox-list-head">
          <TextField
            size="s"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
            placeholder="제목·보낸 사람 검색"
          />
        </header>
        {query === "없음" ? (
          <EmptyState size="s" title="일치하는 항목이 없습니다">
            검색어를 지우거나 다른 탭을 선택해 보세요.
          </EmptyState>
        ) : (
          <div className="inbox-items">
            <button type="button" className="inbox-item" aria-current="true">
              <Avatar initials="서연" color="brand" size="s" />
              <div>
                <strong>릴리스 노트 검수 요청</strong>
                <Badge color="brand" size="xs">검수</Badge>
              </div>
            </button>
            <Divider decorative />
          </div>
        )}
      </section>

      <article className="inbox-detail-pane" aria-label="상세 내용">
        <header className="inbox-detail-head">
          <h2>릴리스 노트 검수 요청</h2>
          <Button variant="outlined" size="s">완료 표시</Button>
        </header>
        <div className="inbox-detail-body">
          <p>이번 배포에 포함될 변경 사항 문구를 확인해 주세요.</p>
        </div>
        <form className="inbox-reply">
          <Textarea
            size="s"
            value={reply}
            onChange={(e) => setReply(e.currentTarget.value)}
            placeholder="답글을 입력하세요"
          />
          <Button type="submit" color="brand" variant="accent" size="s">
            답글 남기기
          </Button>
        </form>
      </article>
    </div>
  );
}`,
    angular: `<div class="inbox-shell" data-mode="split">
  <section class="inbox-list-pane" aria-label="요청 목록">
    <header class="inbox-list-head">
      <div hkuiTextFieldControl size="s">
        <input hkuiTextField type="search" placeholder="제목·보낸 사람 검색" />
      </div>
    </header>
    <div class="inbox-items">
      <button type="button" class="inbox-item" aria-current="true">
        <span hkuiAvatar initials="서연" color="brand" size="s"></span>
        <div>
          <strong>릴리스 노트 검수 요청</strong>
          <span hkuiBadge color="brand" size="xs">검수</span>
        </div>
      </button>
      <hr hkuiDivider />
    </div>
  </section>

  <article class="inbox-detail-pane" aria-label="상세 내용">
    <header class="inbox-detail-head">
      <h2>릴리스 노트 검수 요청</h2>
      <button type="button" hkuiButton variant="outlined" size="s">완료 표시</button>
    </header>
    <div class="inbox-detail-body">
      <p>이번 배포에 포함될 변경 사항 문구를 확인해 주세요.</p>
    </div>
    <form class="inbox-reply">
      <textarea hkuiTextarea size="s" placeholder="답글을 입력하세요"></textarea>
      <button type="submit" hkuiButton color="brand" variant="accent" size="s">
        답글 남기기
      </button>
    </form>
  </article>
</div>`,
  },
};
