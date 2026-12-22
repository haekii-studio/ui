import type { TemplateEntry } from "../model/types";

export const AUTH_LOGIN_TEMPLATE: TemplateEntry = {
  slug: "auth/login",
  previewHref: "/templates/preview/auth/login/",
  group: "auth",
  label: "로그인",
  name: "로그인 (Login)",
  summary:
    "전역 탐색 없이 단일 인증 흐름에 집중하는 화면입니다. 중앙 카드형, 좌우 분할형, 미니멀 패스키형 세 가지 구성을 전환하고 간편 로그인 노출과 모바일 1열 전환을 바로 비교합니다.",
  scenes: [
    {
      id: "centered",
      label: "중앙 카드형",
      summary:
        "낮은 바탕면 위에 단일 테두리 카드를 가운데 배치해 가장 짧은 시선 이동으로 로그인을 마칩니다.",
    },
    {
      id: "split",
      label: "좌우 분할형",
      summary:
        "데스크톱에서 좌측 브랜드 안내 패널과 우측 입력 폼을 반반 나누고, 모바일에서는 좌측 패널을 숨깁니다.",
    },
    {
      id: "minimal",
      label: "미니멀 패스키형",
      summary:
        "카드 테두리와 비밀번호 칸을 덜어 내고 이메일과 패스키·SSO 중심의 좁은 단일 열로 집중도를 높입니다.",
    },
  ],
  controls: [
    {
      id: "variant",
      label: "화면 구성",
      default: "centered",
      options: [
        { value: "centered", label: "중앙 카드형" },
        { value: "split", label: "좌우 분할형" },
        { value: "minimal", label: "미니멀 패스키형" },
      ],
    },
    {
      id: "social",
      label: "간편 로그인",
      default: "on",
      options: [
        { value: "on", label: "표시" },
        { value: "off", label: "숨김" },
      ],
    },
  ],
  whenToUse: [
    "제품 첫 진입이나 세션 만료 뒤 다른 메뉴 없이 인증 하나만 끝내야 할 때",
    "이메일·비밀번호 입력과 패스키·SSO 진입 경로를 같은 시선 축에 정리해야 할 때",
    "데스크톱에서는 브랜드 맥락을 짧게 안내하되 모바일에서는 입력 폼만 곧바로 보여 줘야 할 때",
  ],
  whenNotToUse: [
    "이미 로그인한 사용자의 비밀번호 변경이나 보안 설정 화면인 경우",
    "가입 정보·결제 수단·팀 초대처럼 여러 단계를 거쳐야 하는 온보딩 흐름인 경우",
    "대시보드나 문서 화면의 맥락을 유지한 채 짧은 재인증만 요구하는 경우",
  ],
  alternatives: [
    {
      name: "설정 화면 (Settings Form)",
      reason: "로그인된 상태에서 보안·계정 정보를 바꿀 때는 구획형 폼이 자연스럽습니다.",
    },
    {
      name: "모달 다이얼로그 (Modal Dialog)",
      reason: "공개 화면을 열람하다가 작업 직전에만 짧은 재인증이 필요할 때 흐름을 끊지 않습니다.",
    },
  ],
  responsiveRules: [
    {
      area: "전체 골격",
      desktop: "중앙 카드형은 최대 420px 카드, 좌우 분할형은 50:50 분할, 미니멀은 380px 단일 열",
      mobile: "모든 변형이 100% 폭 단일 열로 전환되며 좌우 여백을 유지해 화면 끝에 붙지 않음",
    },
    {
      area: "브랜드 패널 (분할형)",
      desktop: "좌측 낮은 바탕면에 로고·핵심 가치 문장·요약 항목 3줄을 세로로 정렬",
      mobile: "52rem 미만에서 완전히 숨기고 우측 입력 폼 상단 브랜드 마크만 남김",
    },
    {
      area: "카드·여백 비율",
      desktop:
        "카드 안쪽 여백(32px 기준) > 구획 간격(20px) > 필드 간격(16px) > 라벨-입력 간격(4px)",
      mobile: "바깥 화면 여백을 줄이되 카드 안쪽과 입력 칸 높이는 터치하기 충분한 크기로 유지",
    },
    {
      area: "보조 옵션 행",
      desktop: "로그인 상태 유지 체크박스와 비밀번호 찾기 링크를 한 줄 양끝에 정렬",
      mobile: "좁은 폭에서도 겹치지 않도록 자동 줄바꿈을 허용하고 최소 간격을 유지",
    },
  ],
  visualRules: [
    {
      kind: "do",
      title: "바깥 여백 ≥ 묶음 간격 ≥ 내부 간격",
      detail:
        "카드 여백을 필드 간격보다 넉넉하게 두고, 라벨과 입력 칸 사이는 가장 좁게 붙여 짝이 한눈에 읽히게 합니다.",
    },
    {
      kind: "do",
      title: "Primary 버튼은 화면당 하나만 배치",
      detail:
        "이메일 제출 버튼 하나만 브랜드 채움으로 강조하고, 패스키·SSO 버튼은 테두리 스타일로 물러나게 합니다.",
    },
    {
      kind: "do",
      title: "폼 폭을 380~420px로 제한",
      detail:
        "입력 칸이 화면 끝까지 늘어나지 않도록 폭을 잡아 시선과 손의 이동 거리를 짧게 유지합니다.",
    },
    {
      kind: "avoid",
      title: "카드 안에 또 테두리 상자 중첩",
      detail:
        "분할형과 미니멀형에서는 폼을 감싸는 추가 카드 테두리를 제거해 경계가 이중으로 겹치지 않게 합니다.",
    },
    {
      kind: "avoid",
      title: "색만으로 입력 오류를 알림",
      detail:
        "오류 상태에서는 입력 칸의 잘못된 상태 표시와 함께 바로 아래 문구로 원인을 글로 적습니다.",
    },
  ],
  components: ["card", "field", "text-field", "checkbox", "button", "divider", "callout"],
  code: {
    react: `import { Button, Card, Checkbox, Divider, Field, TextField } from "@haekii-studio/ui-react";

export function LoginScreen() {
  return (
    <main className="login-page">
      <Card
        variant="outlined"
        size="l"
        className="login-card"
        footer={
          <span>
            아직 계정이 없으신가요? <a href="/signup">워크스페이스 시작하기</a>
          </span>
        }
      >
        <header className="login-header">
          <h1>워크스페이스에 로그인</h1>
          <p>팀 프로젝트와 문서를 한곳에서 이어갑니다.</p>
        </header>

        <form className="hkui-field-group" noValidate>
          <Field label="업무 이메일" required>
            <TextField
              type="email"
              name="email"
              autoComplete="email"
              placeholder="name@example.com"
            />
          </Field>

          <Field label="비밀번호" required>
            <TextField
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="비밀번호 입력"
            />
          </Field>

          <div className="login-row">
            <label>
              <Checkbox name="remember" size="s" />
              <span>로그인 상태 유지</span>
            </label>
            <a href="/forgot-password">비밀번호 찾기</a>
          </div>

          <Button type="submit" color="brand" variant="accent">
            로그인
          </Button>
        </form>

        <Divider>또는</Divider>

        <div className="login-sso">
          <Button variant="outlined">패스키로 로그인</Button>
          <Button variant="outlined">SSO로 계속하기</Button>
        </div>
      </Card>
    </main>
  );
}`,
    angular: `<main class="login-page">
  <section hkuiCard variant="outlined" size="l" class="login-card">
    <header class="login-header">
      <h1>워크스페이스에 로그인</h1>
      <p>팀 프로젝트와 문서를 한곳에서 이어갑니다.</p>
    </header>

    <form class="hkui-field-group" novalidate>
      <div hkuiField label="업무 이메일" [required]="true">
        <input
          hkuiTextField
          type="email"
          name="email"
          autocomplete="email"
          placeholder="name@example.com"
        />
      </div>

      <div hkuiField label="비밀번호" [required]="true">
        <input
          hkuiTextField
          type="password"
          name="password"
          autocomplete="current-password"
          placeholder="비밀번호 입력"
        />
      </div>

      <div class="login-row">
        <label>
          <input hkuiCheckbox type="checkbox" name="remember" size="s" />
          <span>로그인 상태 유지</span>
        </label>
        <a href="/forgot-password">비밀번호 찾기</a>
      </div>

      <button hkuiButton type="submit" color="brand" variant="accent">로그인</button>
    </form>

    <div hkuiDivider role="separator"><span>또는</span></div>

    <div class="login-sso">
      <button hkuiButton type="button" variant="outlined">패스키로 로그인</button>
      <button hkuiButton type="button" variant="outlined">SSO로 계속하기</button>
    </div>

    <div slot="footer">
      아직 계정이 없으신가요? <a href="/signup">워크스페이스 시작하기</a>
    </div>
  </section>
</main>`,
  },
};
