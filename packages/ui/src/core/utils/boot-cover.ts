// 빌드 타임(Vite · Astro · Angular 등)에서 index.html에 삽입하는 화이트라벨 0ms 부트 스플래시 빌더.
// 브라우저 DOM 전역 없이 Node 환경에서도 바로 실행할 수 있는 순수 문자열 생성 유틸이다.

import { DEFAULT_BOOT_COVER_ID, DEFAULT_BOOT_STYLE_ID } from "./page-transition.js";

export interface BootCoverMarkupOptions {
  /** 부트 스플래시 요소 id. 기본 "hkui-boot-cover". */
  id?: string;
  /** 인라인 <style> 요소 id. 기본 "hkui-boot-style". */
  styleId?: string;
  /** 스크린 리더 상태 문구(aria-label). 기본 "화면을 준비하는 중입니다". */
  label?: string;
  /** 라이트 모드 기본 배경색(테마 surface-lowered 기준). 기본 "#f5f4f8". */
  lightBackground?: string;
  /** 다크 모드 기본 배경색(테마 surface-lowered 기준). 기본 "#131318". */
  darkBackground?: string;
  /** 강조 색조 각도(OKLCH hue, 0~360). 기본 285(soft 테마 라벤더). */
  accentHue?: number;
}

export interface BootCoverMarkup {
  readonly id: string;
  readonly styleId: string;
  readonly style: string;
  readonly html: string;
}

/**
 * 특정 제품명이나 이니셜을 넣지 않는 화이트라벨 0ms 부트 스플래시 CSS·HTML을 생성한다.
 * - 기본 상태: 3×3 기하학 도트 매트릭스 + 4px 도트 디더 텍스처 + 가는 쉬머 레일
 * - 커스텀 브랜딩 재방문: html[data-hkui-boot-logo="custom"]과 --hkui-boot-logo-url이 있으면 자체 로고를 표시한다.
 * - #root 바깥 형제 노드로 배치하면 프레임워크 마운트 시 CSS 키프레임이 초기화되지 않는다.
 */
export function createBootCoverMarkup(options: BootCoverMarkupOptions = {}): BootCoverMarkup {
  const id = options.id ?? DEFAULT_BOOT_COVER_ID;
  const styleId = options.styleId ?? DEFAULT_BOOT_STYLE_ID;
  const label = (options.label ?? "화면을 준비하는 중입니다").replace(/"/g, "&quot;");
  const lightBg = options.lightBackground ?? "#f5f4f8";
  const darkBg = options.darkBackground ?? "#131318";
  const hue = Number.isFinite(options.accentHue) ? Number(options.accentHue) : 285;
  const secondaryHue = (hue + 303) % 360;
  const warmHue = (hue + 103) % 360;

  const style = `.hkui-boot-cover{--bc-bg:${lightBg};--bc-aura-1:oklch(0.84 0.085 ${hue} / 32%);--bc-aura-2:oklch(0.87 0.06 ${secondaryHue} / 26%);--bc-aura-3:oklch(0.9 0.055 ${warmHue} / 18%);--bc-dot-grid:oklch(0.32 0.03 ${hue} / 6%);--bc-frame-bg:oklch(1 0 0 / 74%);--bc-frame-border:oklch(0.3 0.02 ${hue} / 10%);--bc-frame-highlight:oklch(1 0 0 / 92%);--bc-frame-shadow:0 14px 36px -16px oklch(0.28 0.06 ${hue} / 22%),0 2px 6px oklch(0 0 0 / 4%);--bc-accent:oklch(0.54 0.145 ${hue});--bc-track:oklch(0.3 0.02 ${hue} / 9%);position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background-color:var(--bc-bg);background-image:radial-gradient(62% 54% at 18% 18%,var(--bc-aura-1),transparent 72%),radial-gradient(56% 50% at 84% 82%,var(--bc-aura-2),transparent 74%),radial-gradient(46% 42% at 52% 46%,var(--bc-aura-3),transparent 72%);opacity:1;transition:opacity 520ms cubic-bezier(0.22,1,0.36,1);user-select:none;-webkit-user-select:none}
html[data-hkui-boot-scheme="dark"] .hkui-boot-cover{--bc-bg:${darkBg};--bc-aura-1:oklch(0.46 0.14 ${hue} / 26%);--bc-aura-2:oklch(0.44 0.11 ${secondaryHue} / 20%);--bc-aura-3:oklch(0.45 0.11 ${(hue + 47) % 360} / 14%);--bc-dot-grid:oklch(1 0 0 / 5%);--bc-frame-bg:oklch(0.22 0.012 ${hue} / 72%);--bc-frame-border:oklch(1 0 0 / 13%);--bc-frame-highlight:oklch(1 0 0 / 18%);--bc-frame-shadow:0 18px 44px -16px oklch(0 0 0 / 62%),0 2px 8px oklch(0 0 0 / 32%);--bc-accent:oklch(0.76 0.125 ${hue});--bc-track:oklch(1 0 0 / 11%)}
.hkui-boot-cover::before{content:"";position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(circle at 1px 1px,var(--bc-dot-grid) 1px,transparent 0);background-size:4px 4px;mask-image:radial-gradient(ellipse 72% 68% at 50% 50%,#000 32%,transparent 94%);-webkit-mask-image:radial-gradient(ellipse 72% 68% at 50% 50%,#000 32%,transparent 94%)}
.hkui-boot-cover[data-leaving]{opacity:0;pointer-events:none}
.hkui-boot-center{position:relative;display:flex;flex-direction:column;align-items:center;gap:20px;transition:transform 520ms cubic-bezier(0.22,1,0.36,1)}
.hkui-boot-cover[data-leaving] .hkui-boot-center{transform:scale(0.965)}
.hkui-boot-mark{position:relative;width:60px;height:60px;border-radius:18px;display:grid;place-items:center;background-color:var(--bc-frame-bg);border:1px solid var(--bc-frame-border);box-shadow:inset 0 1px 0 0 var(--bc-frame-highlight),var(--bc-frame-shadow);-webkit-backdrop-filter:blur(16px) saturate(140%);backdrop-filter:blur(16px) saturate(140%)}
.hkui-boot-matrix{width:26px;height:26px;display:block}
.hkui-boot-dot{fill:var(--bc-accent);opacity:0.24;transform-box:fill-box;transform-origin:center;animation:hkui-boot-dot 1.45s cubic-bezier(0.4,0,0.2,1) infinite}
.hkui-boot-dot[data-d="0"]{animation-delay:0ms}.hkui-boot-dot[data-d="1"]{animation-delay:110ms}.hkui-boot-dot[data-d="2"]{animation-delay:220ms}.hkui-boot-dot[data-d="3"]{animation-delay:330ms}.hkui-boot-dot[data-d="4"]{animation-delay:440ms}
.hkui-boot-custom-logo{display:none;width:36px;height:36px;border-radius:10px;background-image:var(--hkui-boot-logo-url);background-size:contain;background-position:center;background-repeat:no-repeat}
html[data-hkui-boot-logo="custom"] .hkui-boot-matrix{display:none}
html[data-hkui-boot-logo="custom"] .hkui-boot-custom-logo{display:block}
.hkui-boot-rail{position:relative;width:108px;height:2.5px;border-radius:9999px;background-color:var(--bc-track);overflow:hidden}
.hkui-boot-rail::after{content:"";position:absolute;inset:0;width:48%;border-radius:inherit;background:linear-gradient(90deg,transparent,var(--bc-accent),transparent);animation:hkui-boot-rail 1.35s cubic-bezier(0.45,0.05,0.55,0.95) infinite}
@keyframes hkui-boot-dot{0%,100%{opacity:0.24;transform:scale(0.84)}42%{opacity:1;transform:scale(1)}}
@keyframes hkui-boot-rail{0%{transform:translateX(-115%)}100%{transform:translateX(230%)}}
@media (prefers-reduced-motion:reduce){.hkui-boot-cover{transition-duration:140ms}.hkui-boot-cover[data-leaving] .hkui-boot-center{transform:none}.hkui-boot-dot{animation:none;opacity:0.72}.hkui-boot-rail::after{animation:none;width:100%;opacity:0.45}}`;

  const html = `<div id="${id}" class="hkui-boot-cover" role="status" aria-live="polite" aria-label="${label}">
  <div class="hkui-boot-center">
    <div class="hkui-boot-mark" aria-hidden="true">
      <svg class="hkui-boot-matrix" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect class="hkui-boot-dot" data-d="0" x="1.5" y="1.5" width="5" height="5" rx="1.6" />
        <rect class="hkui-boot-dot" data-d="1" x="9.5" y="1.5" width="5" height="5" rx="1.6" />
        <rect class="hkui-boot-dot" data-d="2" x="17.5" y="1.5" width="5" height="5" rx="1.6" />
        <rect class="hkui-boot-dot" data-d="1" x="1.5" y="9.5" width="5" height="5" rx="1.6" />
        <rect class="hkui-boot-dot" data-d="2" x="9.5" y="9.5" width="5" height="5" rx="1.6" />
        <rect class="hkui-boot-dot" data-d="3" x="17.5" y="9.5" width="5" height="5" rx="1.6" />
        <rect class="hkui-boot-dot" data-d="2" x="1.5" y="17.5" width="5" height="5" rx="1.6" />
        <rect class="hkui-boot-dot" data-d="3" x="9.5" y="17.5" width="5" height="5" rx="1.6" />
        <rect class="hkui-boot-dot" data-d="4" x="17.5" y="17.5" width="5" height="5" rx="1.6" />
      </svg>
      <span class="hkui-boot-custom-logo"></span>
    </div>
    <div class="hkui-boot-rail" aria-hidden="true"></div>
  </div>
</div>`;

  return { id, styleId, style, html };
}

export interface BootInitScriptOptions {
  /** 기본 테마 이름. 지정하면 html[data-hkui-theme]를 즉시 건다. */
  theme?: string;
  /** localStorage에서 컬러 스킴("light" | "dark" | "system")을 읽을 키. */
  schemeStorageKey?: string;
  /** localStorage에서 배율("90"~"110")을 읽을 키. */
  scaleStorageKey?: string;
  /** localStorage에서 커스텀 브랜딩 JSON({ hasCustomLogo, logoUrl, themeColor, title })을 읽을 키. */
  brandStorageKey?: string;
  /** 라이트 모드 기본 배경색. 기본 "#f5f4f8". */
  lightBackground?: string;
  /** 다크 모드 기본 배경색. 기본 "#131318". */
  darkBackground?: string;
  /** 커스텀 로고 URL로 허용할 경로 접두사 패턴(정규식 소스). 기본 "^\\/(api\\/v1\\/branding\\/assets\\/|brand\\/)". */
  logoPathPrefixPattern?: string;
}

/**
 * `<head>`에서 번들보다 먼저 동기 실행해 컬러 스킴·배율·커스텀 로고를 0ms에 맞추는 짧은 인라인 스크립트를 만든다.
 */
export function createBootInitScript(options: BootInitScriptOptions = {}): string {
  const theme = options.theme ?? "";
  const schemeKey = options.schemeStorageKey ?? "hkui:color-scheme";
  const scaleKey = options.scaleStorageKey ?? "hkui:scale";
  const brandKey = options.brandStorageKey ?? "hkui:boot-brand:v1";
  const lightBg = options.lightBackground ?? "#f5f4f8";
  const darkBg = options.darkBackground ?? "#131318";
  const logoPrefix = options.logoPathPrefixPattern ?? "^/(?:api/v1/branding/assets/|brand/)";

  return `(function(){var r=document.documentElement;window.__HKUI_BOOT_START__=typeof performance!=="undefined"&&typeof performance.now==="function"?performance.now():Date.now();var s="system",sc="100",b=null;try{var rs=localStorage.getItem(${JSON.stringify(schemeKey)});if(rs==="light"||rs==="dark")s=rs;var rsc=localStorage.getItem(${JSON.stringify(scaleKey)});if(rsc==="90"||rsc==="95"||rsc==="105"||rsc==="110")sc=rsc;var rb=localStorage.getItem(${JSON.stringify(brandKey)});if(rb)b=JSON.parse(rb);}catch(_){}${theme ? `r.setAttribute("data-hkui-theme",${JSON.stringify(theme)});` : ""}if(s==="system"){r.removeAttribute("data-hkui-color-scheme");}else{r.setAttribute("data-hkui-color-scheme",s);}if(sc==="100"){r.removeAttribute("data-hkui-scale");}else{r.setAttribute("data-hkui-scale",sc);}var d=s==="dark"||(s==="system"&&typeof window.matchMedia==="function"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var bg=d?${JSON.stringify(darkBg)}:${JSON.stringify(lightBg)};r.setAttribute("data-hkui-boot-scheme",d?"dark":"light");r.style.colorScheme=d?"dark":"light";r.style.backgroundColor=bg;var tc=b&&typeof b.themeColor==="string"&&/^#[0-9a-fA-F]{3,8}$/.test(b.themeColor)?b.themeColor:bg;var mt=document.querySelector('meta[name="theme-color"]');if(mt)mt.setAttribute("content",tc);var re=new RegExp(${JSON.stringify(logoPrefix)}+"[a-zA-Z0-9._/?=&%-]+$");if(b&&b.hasCustomLogo===true&&typeof b.logoUrl==="string"&&re.test(b.logoUrl)){r.setAttribute("data-hkui-boot-logo","custom");r.style.setProperty("--hkui-boot-logo-url",'url("'+b.logoUrl+'")');}if(b&&typeof b.title==="string"&&b.title.trim()){document.title=b.title.trim();}})();`;
}
