import type { TemplateEntry } from "../model/types";

export const SETTINGS_ACCOUNT_TEMPLATE: TemplateEntry = {
  slug: "settings/account",
  previewHref: "/templates/preview/settings/account/",
  group: "settings",
  label: "설정 화면",
  name: "설정 화면 (Settings Form)",
  summary:
    "프로필·알림·공개 범위·위험 구역을 2단 구획 또는 탭 형식으로 정리하고, 값을 바꾸면 나타나는 하단 고정 저장 바를 확인합니다.",
  scenes: [
    {
      id: "two-column",
      label: "2단 구획형",
      summary: "왼쪽에 구획 설명을, 오른쪽에 입력 폼을 나란히 배치한 표준 설정 화면입니다.",
    },
    {
      id: "tabbed",
      label: "상단 탭형",
      summary: "상단 탭으로 구획을 나누어 한 번에 한 주제에 집중하는 단일 열 설정 화면입니다.",
    },
  ],
  controls: [
    {
      id: "layout",
      label: "폼 배치",
      default: "two-column",
      options: [
        { value: "two-column", label: "2단 구획 · 좌 설명 + 우 입력" },
        { value: "tabbed", label: "상단 탭 · 단일 열" },
      ],
    },
    {
      id: "saveBar",
      label: "저장 바 표시",
      default: "on-dirty",
      options: [
        { value: "on-dirty", label: "변경 시 자동 표시" },
        { value: "always", label: "항상 표시" },
      ],
    },
  ],
  whenToUse: [
    "프로필·알림·공개 범위·보안처럼 성격이 다른 설정을 한 페이지에서 안정적으로 고칠 때",
    "항목이 여러 개라 실수로 저장하지 않고 나가는 일을 막는 변경 감지 저장 바가 필요할 때",
    "파괴적 작업(탈퇴·삭제)을 일반 입력 구획과 분명하게 분리해 안내해야 할 때",
  ],
  whenNotToUse: [
    "로그인·비밀번호 찾기처럼 입력 2~3개로 끝나는 단일 인증 화면",
    "즉시 필터를 바꾸며 결과를 보는 실시간 검색·표 도구 모음",
    "순서대로 통과해야 하는 다단계 가입 마법사",
  ],
  alternatives: [
    {
      name: "로그인 (Login)",
      reason: "초기 진입과 인증에만 집중할 때는 중앙 카드형이나 분할형 인증 화면이 맞습니다.",
    },
    {
      name: "업무 워크스페이스 (App Workspace)",
      reason: "여러 업무 화면을 오가며 현황을 살피는 공간에는 사이드바 우선 앱 셸이 적합합니다.",
    },
  ],
  responsiveRules: [
    {
      area: "구획 격자",
      desktop:
        "2단 구획형은 260px 설명 열과 입력 열로 나란히 두고, 탭형은 600px 단일 열에 집중합니다.",
      mobile: "모든 구획이 1열로 자연스럽게 쌓여 입력 칸 폭과 터치 영역을 넉넉히 확보합니다.",
    },
    {
      area: "알림 스위치 행",
      desktop: "제목·설명과 스위치를 한 줄 양 끝에 정렬합니다.",
      mobile: "설명이 두 줄로 내려가도 스위치는 오른쪽 끝에 고정되어 누르기 쉽습니다.",
    },
    {
      area: "하단 고정 저장 바",
      desktop: "안내 문구와 되돌리기·저장 버튼을 한 줄 양 끝에 맞춥니다.",
      mobile: "안내 문구 아래에 두 버튼을 균등 폭으로 배치해 손가락으로 누르기 편합니다.",
    },
  ],
  visualRules: [
    {
      kind: "do",
      title: "설정 구획 사이는 구분선과 여백으로만 나눕니다",
      detail: "각 구획을 카드로 감싸지 않으면 입력 칸 테두리가 깔끔하게 읽히고 시선이 차분합니다.",
    },
    {
      kind: "do",
      title: "위험 구역은 별도 콜아웃과 테두리 버튼으로 분리합니다",
      detail: "저장 버튼과 색·위치를 확실히 떨어뜨려 의도하지 않은 파괴적 클릭을 예방합니다.",
    },
    {
      kind: "do",
      title: "강조 채움 버튼은 변경 사항 저장 하나만 둡니다",
      detail: "사진 변경이나 되돌리기는 테두리·플레인 스타일로 낮추어 저장 동선을 분명히 합니다.",
    },
    {
      kind: "avoid",
      title: "한 줄 입력 칸을 화면 끝까지 늘리지 않습니다",
      detail:
        "읽기 폭(600px 안팎) 안에 입력 폼을 모아 눈의 이동 거리를 줄이고 정돈된 인상을 유지합니다.",
    },
    {
      kind: "avoid",
      title: "저장 바가 마지막 구획 내용을 가리지 않게 둡니다",
      detail:
        "스크롤 컨테이너 아래쪽에 충분한 여백을 남겨 끝까지 내렸을 때 위험 구역 버튼이 온전히 보입니다.",
    },
  ],
  components: [
    "field",
    "text-field",
    "textarea",
    "switch",
    "radio-group",
    "avatar",
    "button",
    "callout",
    "divider",
    "badge",
  ],
  code: {
    react: `import {
  Avatar,
  Button,
  Callout,
  Divider,
  Field,
  FieldGroup,
  RadioGroup,
  Switch,
  TextField,
  Textarea,
} from "@haekii-studio/ui-react";
import { useState } from "react";

export function AccountSettingsForm() {
  const [name, setName] = useState("김서연");
  const [mention, setMention] = useState(true);
  const [visibility, setVisibility] = useState("team");
  const [dirty, setDirty] = useState(false);

  return (
    <form className="settings-page" onChange={() => setDirty(true)}>
      <section className="settings-section">
        <div className="settings-aside">
          <h2>프로필</h2>
          <p>팀원에게 표시되는 기본 정보입니다.</p>
        </div>
        <FieldGroup>
          <div className="avatar-row">
            <Avatar initials="서연" color="brand" size="l" />
            <Button variant="outlined" size="s">사진 변경</Button>
          </div>
          <Field label="이름" required>
            <TextField value={name} onChange={(e) => setName(e.currentTarget.value)} />
          </Field>
          <Field label="소개">
            <Textarea rows={3} placeholder="담당 업무를 간단히 소개해 주세요." />
          </Field>
        </FieldGroup>
      </section>

      <Divider />

      <section className="settings-section">
        <div className="settings-aside">
          <h2>알림</h2>
          <p>받고 싶은 알림 종류를 선택합니다.</p>
        </div>
        <label className="switch-row">
          <div>
            <strong>멘션 및 댓글 알림</strong>
            <p>과제나 문서에 이름이 언급되면 즉시 알립니다.</p>
          </div>
          <Switch checked={mention} onChange={(e) => setMention(e.currentTarget.checked)} />
        </label>
      </section>

      <Divider />

      <section className="settings-section">
        <div className="settings-aside">
          <h2>공개 범위</h2>
        </div>
        <RadioGroup
          label="프로필 공개 범위"
          value={visibility}
          onValueChange={(value) => {
            setVisibility(value);
            setDirty(true);
          }}
          items={[
            { value: "team", label: "팀 내부만 공개" },
            { value: "link", label: "링크가 있는 사용자" },
            { value: "public", label: "전체 공개" },
          ]}
        />
      </section>

      <Divider />

      <section className="settings-section">
        <div className="settings-aside">
          <h2>위험 구역</h2>
        </div>
        <Callout color="danger" variant="filled-outlined">
          <strong>워크스페이스 나가기</strong>
          <p>나가면 현재 과제와 문서 접근 권한이 즉시 해제됩니다.</p>
          <Button color="danger" variant="outlined" size="s">워크스페이스 나가기</Button>
        </Callout>
      </section>

      {dirty && (
        <div className="settings-save-bar">
          <span>저장되지 않은 변경 사항이 있습니다</span>
          <div>
            <Button variant="outlined" size="s" onClick={() => setDirty(false)}>되돌리기</Button>
            <Button type="submit" color="brand" variant="accent" size="s">변경 사항 저장</Button>
          </div>
        </div>
      )}
    </form>
  );
}`,
    angular: `<form class="settings-page">
  <section class="settings-section">
    <div class="settings-aside">
      <h2>프로필</h2>
      <p>팀원에게 표시되는 기본 정보입니다.</p>
    </div>
    <div hkuiFieldGroup>
      <div class="avatar-row">
        <span hkuiAvatar initials="서연" color="brand" size="l"></span>
        <button type="button" hkuiButton variant="outlined" size="s">사진 변경</button>
      </div>
      <div hkuiField label="이름" required>
        <input hkuiTextField name="name" value="김서연" />
      </div>
      <div hkuiField label="소개">
        <textarea hkuiTextarea name="bio" rows="3"></textarea>
      </div>
    </div>
  </section>

  <hr hkuiDivider />

  <section class="settings-section">
    <div class="settings-aside">
      <h2>알림</h2>
      <p>받고 싶은 알림 종류를 선택합니다.</p>
    </div>
    <label class="switch-row">
      <div>
        <strong>멘션 및 댓글 알림</strong>
        <p>과제나 문서에 이름이 언급되면 즉시 알립니다.</p>
      </div>
      <input type="checkbox" role="switch" hkuiSwitch checked />
    </label>
  </section>

  <hr hkuiDivider />

  <section class="settings-section">
    <div class="settings-aside">
      <h2>공개 범위</h2>
    </div>
    <fieldset hkuiRadioGroup>
      <legend>프로필 공개 범위</legend>
      <label><input type="radio" name="visibility" value="team" checked /> 팀 내부만 공개</label>
      <label><input type="radio" name="visibility" value="link" /> 링크가 있는 사용자</label>
      <label><input type="radio" name="visibility" value="public" /> 전체 공개</label>
    </fieldset>
  </section>

  <hr hkuiDivider />

  <section class="settings-section">
    <div class="settings-aside">
      <h2>위험 구역</h2>
    </div>
    <div hkuiCallout color="danger" variant="filled-outlined">
      <div class="hkui-callout-body">
        <strong>워크스페이스 나가기</strong>
        <p>나가면 현재 과제와 문서 접근 권한이 즉시 해제됩니다.</p>
        <button type="button" hkuiButton color="danger" variant="outlined" size="s">
          워크스페이스 나가기
        </button>
      </div>
    </div>
  </section>

  <div class="settings-save-bar">
    <span>저장되지 않은 변경 사항이 있습니다</span>
    <div>
      <button type="button" hkuiButton variant="outlined" size="s">되돌리기</button>
      <button type="submit" hkuiButton color="brand" variant="accent" size="s">
        변경 사항 저장
      </button>
    </div>
  </div>
</form>`,
  },
};
