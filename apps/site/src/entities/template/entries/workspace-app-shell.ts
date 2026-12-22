import type { TemplateEntry } from "../model/types";

export const WORKSPACE_APP_SHELL_TEMPLATE: TemplateEntry = {
  slug: "workspace/app-shell",
  previewHref: "/templates/preview/workspace/app-shell/",
  group: "workspace",
  label: "업무 워크스페이스",
  name: "업무 워크스페이스 (App Workspace)",
  summary:
    "접히는 좌측 사이드바, 브레드크럼 상단 바, 요약 지표 카드, 최근 작업 목록과 선택적 우측 활동 패널을 조합한 업무 앱 기본 화면입니다.",
  scenes: [
    {
      id: "default",
      label: "기본 (사이드바 + 활동 패널)",
      summary: "펼친 좌측 사이드바와 우측 활동 패널을 함께 둔 표준 업무 화면입니다.",
    },
    {
      id: "rail",
      label: "접힌 레일 (아이콘 탐색)",
      summary: "사이드바를 좁은 아이콘 레일로 접어 본문 작업 영역을 넓힌 구성입니다.",
    },
    {
      id: "focused",
      label: "본문 집중 (활동 패널 숨김)",
      summary: "우측 활동 패널을 숨기고 핵심 지표와 최근 작업 목록에 집중한 구성입니다.",
    },
  ],
  controls: [
    {
      id: "sidebar",
      label: "좌측 사이드바",
      default: "expanded",
      options: [
        { value: "expanded", label: "펼침 · 248px" },
        { value: "rail", label: "접힌 레일 · 64px" },
      ],
    },
    {
      id: "aside",
      label: "우측 활동 패널",
      default: "on",
      options: [
        { value: "on", label: "표시 · 280px" },
        { value: "off", label: "숨김" },
      ],
    },
    {
      id: "density",
      label: "화면 밀도",
      default: "comfortable",
      options: [
        { value: "comfortable", label: "보통" },
        { value: "compact", label: "고밀도" },
      ],
    },
  ],
  whenToUse: [
    "과제·문서·일정·팀원처럼 여러 화면을 자주 오가는 업무 앱의 기본 뼈대가 필요할 때",
    "현재 위치 경로와 요약 지표, 최근 변경 내역을 한눈에 확인하고 바로 새 작업을 시작해야 할 때",
    "데스크톱에서는 보조 패널로 맥락을 유지하고 모바일에서는 드로어로 깔끔하게 수납할 때",
  ],
  whenNotToUse: [
    "로그인·초대 수락처럼 전역 탐색이 흐름을 방해하는 단일 목적 화면",
    "항목 수백 건을 정교하게 검색·정렬·일괄 처리하는 표 전용 화면",
    "목록을 훑으며 바로 답글을 남기는 연속 검토 흐름",
  ],
  alternatives: [
    {
      name: "목록-상세 (Inbox & Split View)",
      reason:
        "알림·요청 목록과 본문을 끊임없이 왕복할 때는 2단 분할이나 오버레이 드로어가 빠릅니다.",
    },
    {
      name: "데이터 테이블 (Data Table)",
      reason: "다수 행의 열 비교·정렬·일괄 상태 변경이 핵심이라면 표 중심 화면이 알맞습니다.",
    },
    {
      name: "설정 화면 (Settings Form)",
      reason: "긴 입력 항목을 구획별로 고치고 변경 사항을 저장하는 화면은 설정 폼 패턴을 씁니다.",
    },
  ],
  responsiveRules: [
    {
      area: "좌측 사이드바",
      desktop: "248px 펼침 또는 64px 아이콘 레일로 고정 표시하고 독립 스크롤합니다.",
      mobile: "상단 메뉴 버튼으로 여는 왼쪽 드로어에 같은 탐색 목록을 수납합니다.",
    },
    {
      area: "상단 바",
      desktop: "사이드바를 가로지르지 않고 본문 열 상단에 브레드크럼과 주요 동작을 배치합니다.",
      mobile: "메뉴 버튼·현재 경로·활동 패널 버튼·주요 버튼이 한 줄에 여유 있게 들어갑니다.",
    },
    {
      area: "요약 지표 카드",
      desktop: "3열 균등 격자로 배치해 진행 현황과 마감 압박을 나란히 비교합니다.",
      mobile: "1열 카드로 자연스럽게 쌓여 숫자와 진행 막대가 좁아지지 않습니다.",
    },
    {
      area: "우측 활동 패널",
      desktop: "280px 독립 스크롤 패널로 최근 활동과 마일스톤을 표시하거나 숨깁니다.",
      mobile: "상단 활동 버튼으로 여는 오른쪽 드로어로 전환해 본문 폭을 지킵니다.",
    },
  ],
  visualRules: [
    {
      kind: "do",
      title: "상단 바는 본문 열 안에만 둡니다",
      detail:
        "사이드바가 화면 전체 높이를 점유하면 탐색 위계가 선명해지고 상단 브레드크럼이 본문과 바로 정렬됩니다.",
    },
    {
      kind: "do",
      title: "바 높이의 60% 안팎 컨트롤을 씁니다",
      detail:
        "52px 상단 바에는 S 크기 버튼과 아이콘 버튼을 배치해 위아래 숨 쉴 여백을 일정하게 유지합니다.",
    },
    {
      kind: "do",
      title: "강조 채움 주요 버튼은 화면당 하나만 둡니다",
      detail:
        "상단 바의 새 과제 버튼만 브랜드 채움으로 강조하고, 활동 패널 토글이나 접기 버튼은 플레인으로 물러납니다.",
    },
    {
      kind: "avoid",
      title: "카드 안에 테두리 카드를 겹치지 않습니다",
      detail:
        "최근 작업 목록 안의 행은 1px 구분선과 여백으로만 나누어 이중 테두리와 시각 잡음을 피합니다.",
    },
    {
      kind: "avoid",
      title: "접힌 레일에서 항목 이름을 지우지 않습니다",
      detail:
        "이름과 배지는 화면에서만 숨겨 스크린 리더가 그대로 읽도록 두고, 알림이 있는 항목은 작은 점으로 표시합니다.",
    },
  ],
  components: [
    "sidebar-navigation",
    "breadcrumb",
    "card",
    "badge",
    "avatar",
    "progress-bar",
    "button",
    "drawer",
    "divider",
  ],
  code: {
    react: `import {
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Divider,
  Drawer,
  ProgressBar,
  SidebarNavigation,
  SidebarNavigationGroup,
  SidebarNavigationItem,
} from "@haekii-studio/ui-react";
import { useState } from "react";

export function WorkspaceAppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="workspace-shell">
      <aside className="workspace-sidebar">
        <SidebarNavigation label="워크스페이스 메뉴" collapsed={collapsed} header="Haekii Studio">
          <SidebarNavigationGroup heading="업무">
            <SidebarNavigationItem href="#overview" current>
              개요
            </SidebarNavigationItem>
            <SidebarNavigationItem href="#tasks" badge="14">
              과제
            </SidebarNavigationItem>
          </SidebarNavigationGroup>
        </SidebarNavigation>
      </aside>

      <div className="workspace-body">
        <header className="workspace-topbar">
          <Breadcrumb
            size="s"
            items={[
              { label: "워크스페이스", href: "#workspace" },
              { label: "프로젝트 개요" },
            ]}
          />
          <Button variant="plain" size="s" onClick={() => setCollapsed((v) => !v)}>
            사이드바 전환
          </Button>
          <Button color="brand" variant="accent" size="s">
            새 과제
          </Button>
        </header>

        <main className="workspace-main">
          <div className="kpi-grid">
            <Card variant="outlined" size="s" header="진행 중인 과제">
              <strong>14</strong>
              <ProgressBar value={64} max={100} label="진행 중인 과제 비율" />
            </Card>
            <Card variant="outlined" size="s" header="이번 주 완료">
              <strong>28</strong>
              <Badge color="success" size="s">+6 지난주 대비</Badge>
            </Card>
            <Card variant="outlined" size="s" header="마감 임박">
              <strong>3</strong>
              <Badge color="warning" size="s">오늘 확인</Badge>
            </Card>
          </div>

          <Card variant="outlined" size="s" header="최근 작업">
            <div className="task-row">
              <span>모바일 내비게이션 접근성 점검</span>
              <Badge color="brand" size="s">진행 중</Badge>
              <Avatar initials="서연" color="brand" size="s" />
            </div>
            <Divider decorative />
            <div className="task-row">
              <span>릴리스 노트 초안 작성</span>
              <Badge color="warning" size="s">검수 대기</Badge>
              <Avatar initials="민수" color="success" size="s" />
            </div>
          </Card>
        </main>
      </div>

      <Drawer open={drawerOpen} placement="end" onClose={() => setDrawerOpen(false)}>
        <h2>최근 활동</h2>
      </Drawer>
    </div>
  );
}`,
    angular: `<div class="workspace-shell">
  <aside class="workspace-sidebar">
    <nav hkuiSidebarNavigation [collapsed]="collapsed()" aria-label="워크스페이스 메뉴">
      <div class="hkui-sidebar-navigation-header">Haekii Studio</div>
      <div class="hkui-sidebar-navigation-body">
        <section class="hkui-sidebar-navigation-group" aria-labelledby="ws-work">
          <h2 id="ws-work" class="hkui-sidebar-navigation-heading">업무</h2>
          <ul class="hkui-sidebar-navigation-list">
            <li>
              <a class="hkui-sidebar-navigation-item" href="#overview" aria-current="page">
                <span class="hkui-sidebar-navigation-label">개요</span>
              </a>
            </li>
            <li>
              <a class="hkui-sidebar-navigation-item" href="#tasks">
                <span class="hkui-sidebar-navigation-label">과제</span>
                <span class="hkui-sidebar-navigation-badge">14</span>
              </a>
            </li>
          </ul>
        </section>
      </div>
    </nav>
  </aside>

  <div class="workspace-body">
    <header class="workspace-topbar">
      <nav hkuiBreadcrumb size="s" aria-label="현재 위치">
        <ol>
          <li><a href="#workspace">워크스페이스</a></li>
          <li><span aria-current="page">프로젝트 개요</span></li>
        </ol>
      </nav>
      <button type="button" hkuiButton color="brand" variant="accent" size="s">새 과제</button>
    </header>

    <main class="workspace-main">
      <div class="kpi-grid">
        <article hkuiCard variant="outlined" size="s">
          <div slot="header">진행 중인 과제</div>
          <strong>14</strong>
          <progress hkuiProgressBar value="64" max="100" aria-label="진행 중인 과제 비율"></progress>
        </article>
        <article hkuiCard variant="outlined" size="s">
          <div slot="header">이번 주 완료</div>
          <strong>28</strong>
          <span hkuiBadge color="success" size="s">+6 지난주 대비</span>
        </article>
        <article hkuiCard variant="outlined" size="s">
          <div slot="header">마감 임박</div>
          <strong>3</strong>
          <span hkuiBadge color="warning" size="s">오늘 확인</span>
        </article>
      </div>

      <article hkuiCard variant="outlined" size="s">
        <div slot="header">최근 작업</div>
        <div class="task-row">
          <span>모바일 내비게이션 접근성 점검</span>
          <span hkuiBadge color="brand" size="s">진행 중</span>
          <span hkuiAvatar initials="서연" color="brand" size="s"></span>
        </div>
        <hr hkuiDivider />
        <div class="task-row">
          <span>릴리스 노트 초안 작성</span>
          <span hkuiBadge color="warning" size="s">검수 대기</span>
          <span hkuiAvatar initials="민수" color="success" size="s"></span>
        </div>
      </article>
    </main>
  </div>
</div>`,
  },
};
