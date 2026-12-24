import type { IconName } from "./site-icons";
import { COMPONENTS } from "./components";
import { TEMPLATES } from "./templates";

interface NavItem {
  href: string;
  label: string;
  icon?: IconName;
}

interface NavGroup {
  group: string;
  items: readonly NavItem[];
}

interface SiteSection {
  label: string;
  href: string;
  icon: IconName;
  /** true이면 헤더 메뉴·문서 이동 링크에서 숨긴다. 주소 직접 접근과 sectionOf 판별은 유지한다. */
  hidden?: boolean;
  /** 이 갈래에 속하는 주소 앞부분. 헤더 메뉴 강조와 사이드바 목록 고르기에 쓴다. */
  match: readonly string[];
  nav: readonly NavGroup[];
}

// 사이트의 큰 갈래와 갈래마다의 사이드바 목록. 만든 페이지만 넣는다.
// 문서는 사용법·토큰·화면 설계 규율을, 템플릿은 실제 컴포넌트로 조합한 화면 패턴을, 컴포넌트는 개별 부품 사전을 다룬다.
// 아이콘은 메뉴 항목에 둔다. 컴포넌트 항목은 이름에 맞는 아이콘이 없는 경우가 많아 글자만 둔다.
const SITE_SECTIONS: readonly SiteSection[] = [
  {
    label: "Docs",
    href: "/guide/introduction/",
    icon: "document",
    match: ["/guide/", "/tokens/"],
    nav: [
      {
        group: "시작하기",
        items: [
          { href: "/guide/introduction/", label: "소개", icon: "book" },
          { href: "/guide/installation/", label: "설치", icon: "download" },
          { href: "/guide/page-settings/", label: "페이지 설정", icon: "sliders" },
          { href: "/guide/accessibility/", label: "접근성 · 적응형", icon: "accessibility" },
          { href: "/guide/llms/", label: "LLM 안내 (llms.txt)", icon: "sparkles" },
        ],
      },
      {
        group: "디자인 토큰",
        items: [
          { href: "/tokens/overview/", label: "구조", icon: "layers" },
          { href: "/tokens/color/", label: "색", icon: "palette" },
          { href: "/tokens/shape/", label: "모양", icon: "ruler" },
          { href: "/tokens/materials/", label: "재질과 입체감", icon: "layers" },
          { href: "/tokens/themes/", label: "테마와 프리셋", icon: "palette" },
          { href: "/tokens/font/", label: "글꼴", icon: "text" },
          { href: "/tokens/scale/", label: "배율", icon: "scale" },
        ],
      },
      {
        group: "화면 설계",
        items: [
          { href: "/guide/layout-spacing/", label: "여백과 비례", icon: "ruler" },
          { href: "/guide/layout-structure/", label: "구조 선택과 경계", icon: "layout" },
          { href: "/guide/layout-responsive/", label: "반응형과 모바일 전환", icon: "smartphone" },
        ],
      },
      {
        group: "프레임워크",
        items: [
          { href: "/guide/react/", label: "리액트", icon: "atom" },
          { href: "/guide/angular/", label: "앵귤러", icon: "shield" },
        ],
      },
    ],
  },
  {
    label: "Templates",
    href: TEMPLATES[0].href,
    icon: "layout",
    hidden: true,
    match: ["/templates/"],
    // 플레이그라운드 전용 화면이라 사이트 셸 사이드바 목록이 없다(ADR 0058 · 0060).
    nav: [],
  },
  {
    label: "Components",
    href: COMPONENTS[0].href,
    icon: "grid",
    match: ["/components/"],
    // 2단 사이드바 + 우측 플레이그라운드 전용 화면이라 사이트 셸 사이드바 목록을 쓰지 않는다.
    nav: [],
  },
  {
    label: "Crews",
    href: "/crews/",
    icon: "sparkles",
    match: ["/crews/"],
    // 두 크루 로스터·아바타·Scenes 전용 화면이라 사이트 셸 사이드바 목록을 쓰지 않는다.
    nav: [],
  },
  {
    label: "Customize",
    href: "/customize/",
    icon: "wand",
    hidden: true,
    match: ["/customize/"],
    // 작업대와 미리보기만 있는 한 화면이라 사이드바 목록이 없다.
    nav: [],
  },
];

/** 헤더 탐색과 문서 이동에 노출하는 갈래 목록. */
export const VISIBLE_SITE_SECTIONS: readonly SiteSection[] = SITE_SECTIONS.filter(
  (section) => !section.hidden,
);

/** 주소가 속한 갈래. 어느 갈래에도 속하지 않으면(예: 첫 화면) undefined. */
export const sectionOf = (path: string) =>
  SITE_SECTIONS.find((section) => section.match.some((prefix) => path.startsWith(prefix)));
