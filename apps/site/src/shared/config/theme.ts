import { THEMES } from "@/shared/lib/design-tokens";

// 사이트가 기억하는 테마 선택. 선택지는 디자인 시스템 테마 파일(themes/*.css)에서 읽어 기본 테마를 맨 앞에 둔다.
// 기본값("neutral")은 저장하지 않고 루트 속성을 지워 디자인 시스템 기본 테마를 따르게 한다.
// 기본 번들에 없는 테마 파일은 app/styles/global.css와 Angular 견본 앱이 따로 불러온다.
const LABELS: Record<string, string> = {
  neutral: "뉴트럴",
  retro: "레트로",
  soft: "소프트",
};

export const THEME = {
  storageKey: "hkui-site-theme",
  attribute: "hkuiTheme",
  fallback: "neutral",
  label: "테마",
  options: THEMES.map(({ value }) => ({ value, label: LABELS[value] ?? value })),
} as const;
