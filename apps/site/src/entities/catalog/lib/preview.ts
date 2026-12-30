// 커스터마이징·컴포넌트 디렉토리 화면에 놓을 컴포넌트 기본 모습.
// 빌드 시점에 React 어댑터 렌더러를 정적 마크업(.hkui-*)으로 펼쳐 문서에 바로 그린다.
// 버튼이나 링크를 눌러야 뜨는 오버레이 컴포넌트는 열린 상태의 정적 미니 미리보기를 여기서 구성한다.
import { ToastProvider } from "@haekii-studio/ui-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SANDBOXES } from "../client";
import { BUTTON_LINK } from "../entries/button/sandbox";
import { defaultValues, stageItems, type Values } from "../model/sandbox";
import { RENDERERS } from "../ui/react-renderers";
import { EXAMPLE_ICONS } from "./example-icons";

type Slug = keyof typeof SANDBOXES;

/** 커스터마이징 타일이 쓰는 모습. */
const OVERRIDES: Partial<Record<Slug, string>> = {
  toast: `<div class="hkui-toast"><p class="hkui-toast-title">문서를 저장했습니다</p><p class="hkui-toast-description">방금 고친 내용이 반영되었습니다.</p></div>`,
  "page-progress": `<div style="position:relative;transform:translateZ(0);width:100%;max-width:16rem;height:4.25rem;overflow:hidden;border-radius:var(--hkui-sys-radius-m);border:1px solid var(--hkui-sys-color-surface-border);background:var(--hkui-sys-color-surface-default);padding:0.9rem 0.75rem;display:grid;gap:0.45rem;align-content:center"><div class="hkui-page-progress" data-phase="running"><span class="hkui-page-progress-track" aria-hidden="true"><span class="hkui-page-progress-beam"></span></span></div><span style="display:block;width:52%;height:0.45rem;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-normal)"></span><span style="display:block;width:82%;height:0.45rem;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-quiet)"></span></div>`,
};

/** 변형 표에 맞춘 첫 프리셋 덮어쓰기 값. */
const VALUES: Partial<Record<Slug, Values>> = {
  callout: { size: "s" },
  "empty-state": { size: "s" },
  divider: { label: true },
  table: { size: "s", compact: true },
  "sidebar-navigation": { compact: true, badges: true },
  "time-picker": { value: "09:30" },
  pagination: { size: "s" },
  "load-more": { showProgress: true, size: "s" },
};

// 다른 요소의 id를 가리키는 속성. 공백으로 여러 id를 나열하는 속성도 있다.
const ID_ATTRIBUTES = [
  "id",
  "for",
  "list",
  "commandfor",
  "popovertarget",
  "aria-labelledby",
  "aria-describedby",
  "aria-controls",
];
const ID_ATTRIBUTE = new RegExp(`(\\s)(${ID_ATTRIBUTES.join("|")})="([^"]*)"`, "g");

/**
 * 한 페이지에 견본 여러 개를 함께 놓을 때 id 연결과 라디오 묶음이 서로 엇갈리지 않게,
 * 정적 렌더 결과의 id·참조 속성과 라디오 이름에 접두사를 붙인다.
 */
function scopeHtmlIds(html: string, prefix: string) {
  const definitions = new Map<string, number[]>();
  for (const match of html.matchAll(/\sid="([^"]*)"/g))
    definitions.set(match[1], [...(definitions.get(match[1]) ?? []), match.index]);
  const scoped = (id: string, at: number) => {
    const places = definitions.get(id);
    if (!places) return id;
    let nearest = 0;
    places.forEach((place, index) => {
      if (Math.abs(place - at) < Math.abs(places[nearest] - at)) nearest = index;
    });
    return nearest === 0 ? `${prefix}${id}` : `${prefix}${id}-${nearest + 1}`;
  };
  const withIds = html.replace(
    ID_ATTRIBUTE,
    (_, space: string, name: string, value: string, at: number) => {
      const ids = value
        .split(/\s+/)
        .filter(Boolean)
        .map((id) => scoped(id, at));
      return `${space}${name}="${ids.join(" ")}"`;
    },
  );
  return withIds.replace(/<input\b[^>]*>/g, (tag: string) => {
    if (!/\stype="radio"/.test(tag)) return tag;
    return tag.replace(/(\s)name="([^"]*)"/, `$1name="${prefix}$2"`);
  });
}

function renderStatic(slug: Slug, values: Values, prefix: string): string {
  const render = RENDERERS[slug];
  if (!render) return "";
  const element = render(values, { prefix, icons: EXAMPLE_ICONS, link: BUTTON_LINK });
  const wrapped = slug === "toast" ? createElement(ToastProvider, null, element) : element;
  return scopeHtmlIds(renderToStaticMarkup(wrapped), `${prefix}-`);
}

/**
 * 커스터마이징 페이지 메이슨리 타일에 놓을 프리셋. 컴포넌트의 폭(색·스타일·크기 등)이 한눈에 보이는 프리셋을 고른다.
 * 띄우는 컴포넌트(다이얼로그·드로어 등)는 여는 버튼만 보이므로 첫 프리셋을 쓴다. 적지 않은 컴포넌트도 첫 프리셋이다.
 */
const TILE_SCENES: Partial<Record<Slug, string>> = {
  avatar: "colors",
  badge: "colors",
  button: "colors",
  callout: "colors",
  card: "full",
  checkbox: "checked",
  combobox: "variants",
  "date-picker": "variants",
  "time-picker": "variants",
  divider: "variants",
  field: "group",
  select: "variants",
  "sidebar-navigation": "compact",
  skeleton: "shapes",
  spinner: "sizes",
  switch: "checked",
  table: "compact",
  tabs: "variants",
  pagination: "base",
  "load-more": "base",
  "text-field": "variants",
  textarea: "variants",
};

export function tileHtml(slug: Slug) {
  const override = OVERRIDES[slug];
  if (override) return override;
  const { spec } = SANDBOXES[slug];
  const scene = spec.scenes.find((item) => item.id === TILE_SCENES[slug]) ?? spec.scenes[0];
  const items = stageItems(spec, { ...defaultValues(spec), ...scene.values }, scene.spread);
  return items
    .map((item, index) => renderStatic(slug, item.values, `cust-tile-${slug}-${index}`))
    .join("\n");
}

export interface CardPreview {
  html: string;
  scale: "normal" | "compact" | "mini";
}

/**
 * /components/ 카드 그리드에 놓는 정적 미니 프리뷰.
 * 오버레이·비모달 컴포넌트 9종은 여는 버튼만 나오지 않도록 열린 상태의 미니 UI를 직접 그린다.
 */
const CARD_OVERLAY_PREVIEWS: Partial<Record<Slug, CardPreview>> = {
  popover: {
    scale: "compact",
    html: `<div style="display:grid;justify-items:center;gap:0.4rem">
      <span class="hkui-button" data-variant="outlined" data-size="xs">보기 옵션</span>
      <div style="width:11.5rem;padding:0.625rem 0.75rem;border-radius:var(--hkui-sys-radius-m);border:1px solid var(--hkui-sys-color-surface-border);background:var(--hkui-sys-color-surface-raised);box-shadow:var(--hkui-sys-shadow-m);display:grid;gap:0.3rem;text-align:left">
        <span style="font-size:0.75rem;font-weight:600;color:var(--hkui-sys-color-text-normal)">정렬 기준</span>
        <span style="display:block;height:0.35rem;width:78%;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-normal)"></span>
        <span style="display:block;height:0.35rem;width:54%;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-quiet)"></span>
      </div>
    </div>`,
  },
  "dropdown-menu": {
    scale: "compact",
    html: `<div style="display:grid;justify-items:start;gap:0.35rem">
      <span class="hkui-button" data-variant="outlined" data-size="xs">작업 ▾</span>
      <div class="hkui-dropdown-menu-content" style="position:static;display:grid;min-width:10.5rem;padding:0.3rem;border-radius:var(--hkui-sys-radius-m);border:1px solid var(--hkui-sys-color-surface-border);background:var(--hkui-sys-color-surface-raised);box-shadow:var(--hkui-sys-shadow-m)">
        <div class="hkui-dropdown-menu-item" style="font-size:0.75rem;padding:0.35rem 0.5rem">이름 바꾸기</div>
        <div class="hkui-dropdown-menu-item" data-highlighted="" style="font-size:0.75rem;padding:0.35rem 0.5rem">복제</div>
        <div class="hkui-dropdown-menu-separator" style="margin:0.2rem 0"></div>
        <div class="hkui-dropdown-menu-item" data-color="danger" style="font-size:0.75rem;padding:0.35rem 0.5rem">삭제</div>
      </div>
    </div>`,
  },
  tooltip: {
    scale: "normal",
    html: `<div style="display:grid;justify-items:center;gap:0.375rem">
      <span style="padding:0.28rem 0.58rem;border-radius:var(--hkui-sys-radius-s);background:var(--hkui-sys-color-neutral-fill-loud);color:var(--hkui-sys-color-neutral-on-loud);font-size:0.72rem;font-weight:500;white-space:nowrap;box-shadow:var(--hkui-sys-shadow-s)">링크 복사</span>
      <span class="hkui-button" data-variant="outlined" data-size="xs">복사</span>
    </div>`,
  },
  "modal-dialog": {
    scale: "compact",
    html: `<div style="width:13.5rem;padding:0.75rem 0.875rem;border-radius:var(--hkui-sys-radius-l);border:1px solid var(--hkui-sys-color-surface-border);background:var(--hkui-sys-color-surface-raised);box-shadow:var(--hkui-sys-shadow-m);display:grid;gap:0.5rem;text-align:left">
      <span style="font-size:0.8125rem;font-weight:600;color:var(--hkui-sys-color-text-normal)">이름 바꾸기</span>
      <span style="display:block;height:1.6rem;border-radius:var(--hkui-sys-radius-field);border:1px solid var(--hkui-sys-color-surface-border);background:var(--hkui-sys-color-surface-default)"></span>
      <div style="display:flex;justify-content:flex-end;gap:0.35rem">
        <span class="hkui-button" data-variant="outlined" data-size="xs">취소</span>
        <span class="hkui-button" data-color="brand" data-size="xs">저장</span>
      </div>
    </div>`,
  },
  "alert-dialog": {
    scale: "compact",
    html: `<div style="width:13.5rem;padding:0.75rem 0.875rem;border-radius:var(--hkui-sys-radius-l);border:1px solid var(--hkui-sys-color-surface-border);background:var(--hkui-sys-color-surface-raised);box-shadow:var(--hkui-sys-shadow-m);display:grid;gap:0.45rem;text-align:left">
      <span style="font-size:0.8125rem;font-weight:600;color:var(--hkui-sys-color-text-normal)">항목을 삭제할까요?</span>
      <span style="font-size:0.7rem;color:var(--hkui-sys-color-text-quiet);line-height:1.35">삭제하면 되돌릴 수 없습니다.</span>
      <div style="display:flex;justify-content:flex-end;gap:0.35rem;margin-top:0.1rem">
        <span class="hkui-button" data-variant="outlined" data-size="xs">취소</span>
        <span class="hkui-button" data-color="danger" data-size="xs">삭제</span>
      </div>
    </div>`,
  },
  drawer: {
    scale: "compact",
    html: `<div style="position:relative;width:13.5rem;height:6.5rem;overflow:hidden;border-radius:var(--hkui-sys-radius-m);border:1px solid var(--hkui-sys-color-surface-border);background:var(--hkui-sys-color-surface-default)">
      <div style="padding:0.75rem;display:grid;gap:0.4rem;width:54%;opacity:0.45">
        <span style="display:block;height:0.42rem;width:80%;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-normal)"></span>
        <span style="display:block;height:0.42rem;width:95%;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-quiet)"></span>
        <span style="display:block;height:0.42rem;width:65%;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-quiet)"></span>
      </div>
      <div style="position:absolute;inset-block:0;inset-inline-end:0;width:52%;padding:0.65rem 0.7rem;border-inline-start:1px solid var(--hkui-sys-color-surface-border);background:var(--hkui-sys-color-surface-raised);box-shadow:var(--hkui-sys-shadow-m);display:grid;align-content:start;gap:0.45rem;text-align:left">
        <span style="font-size:0.72rem;font-weight:600;color:var(--hkui-sys-color-text-normal)">필터</span>
        <span style="display:block;height:0.38rem;width:88%;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-normal)"></span>
        <span style="display:block;height:0.38rem;width:66%;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-quiet)"></span>
      </div>
    </div>`,
  },
  "bottom-sheet": {
    scale: "compact",
    html: `<div style="position:relative;width:11.5rem;height:6.5rem;overflow:hidden;border-radius:var(--hkui-sys-radius-m);border:1px solid var(--hkui-sys-color-surface-border);background:var(--hkui-sys-color-surface-default);display:grid;align-content:end">
      <div style="padding:0.4rem 0.75rem 0.65rem;border-top:1px solid var(--hkui-sys-color-surface-border);border-radius:0.75rem 0.75rem 0 0;background:var(--hkui-sys-color-surface-raised);box-shadow:var(--hkui-sys-shadow-m);display:grid;gap:0.375rem;justify-items:center">
        <span style="display:block;width:2rem;height:0.2rem;border-radius:999px;background:var(--hkui-sys-color-neutral-border-loud)"></span>
        <span style="justify-self:start;font-size:0.72rem;font-weight:600;color:var(--hkui-sys-color-text-normal)">공유 방법</span>
        <span style="justify-self:stretch;display:block;height:0.38rem;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-quiet)"></span>
        <span style="justify-self:stretch;display:block;height:0.38rem;width:72%;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-quiet)"></span>
      </div>
    </div>`,
  },
  toast: {
    scale: "compact",
    html: `<div class="hkui-toast" style="width:13.5rem;text-align:left"><p class="hkui-toast-title">문서를 저장했습니다</p><p class="hkui-toast-description">변경 사항이 반영되었습니다.</p></div>`,
  },
  "page-progress": {
    scale: "compact",
    html: `<div style="position:relative;transform:translateZ(0);width:15.5rem;flex:none;height:4.5rem;overflow:hidden;border-radius:var(--hkui-sys-radius-m);border:1px solid var(--hkui-sys-color-surface-border);background:var(--hkui-sys-color-surface-default);padding:0.9rem 0.75rem;display:grid;gap:0.45rem;align-content:center"><div class="hkui-page-progress" data-phase="running"><span class="hkui-page-progress-track" aria-hidden="true"><span class="hkui-page-progress-beam"></span></span></div><span style="display:block;width:52%;height:0.45rem;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-normal)"></span><span style="display:block;width:82%;height:0.45rem;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-quiet)"></span></div>`,
  },
};

const CARD_SCALES: Partial<Record<Slug, CardPreview["scale"]>> = {
  card: "mini",
  table: "compact",
  "sidebar-navigation": "mini",
  "empty-state": "mini",
  "chat-thread": "mini",
  "chat-composer": "mini",
  "chat-message": "compact",
  "work-log": "compact",
  "date-picker": "mini",
  "time-picker": "mini",
  field: "compact",
  combobox: "compact",
  select: "compact",
  "text-field": "compact",
  textarea: "compact",
  callout: "compact",
  tabs: "compact",
  breadcrumb: "compact",
  pagination: "compact",
  "load-more": "compact",
  "radio-group": "compact",
  "progress-bar": "compact",
  skeleton: "compact",
  divider: "compact",
};

const CARD_CUSTOM_HTML: Partial<Record<Slug, string>> = {
  button: `<div style="display:flex;align-items:center;gap:0.5rem">
    <span class="hkui-button" data-color="brand" data-size="s">저장</span>
    <span class="hkui-button" data-variant="outlined" data-size="s">취소</span>
  </div>`,
  badge: `<div style="display:flex;align-items:center;gap:0.375rem">
    <span class="hkui-badge" data-color="brand" data-size="s">진행 중</span>
    <span class="hkui-badge" data-color="success" data-size="s">완료</span>
    <span class="hkui-badge" data-variant="outlined" data-size="s">초안</span>
  </div>`,
  avatar: `<div class="hkui-avatar-group" aria-hidden="true">
    <span class="hkui-avatar" data-size="m" data-color="brand"><span class="hkui-avatar-fallback">김</span></span>
    <span class="hkui-avatar" data-size="m" data-color="info"><span class="hkui-avatar-fallback">이</span></span>
    <span class="hkui-avatar" data-size="m" data-color="success"><span class="hkui-avatar-fallback">박</span></span>
  </div>`,
  switch: `<div style="display:flex;align-items:center;gap:0.625rem;white-space:nowrap;flex:none">
    <label style="white-space:nowrap"><input type="checkbox" role="switch" class="hkui-switch" checked tabindex="-1" /> 자동 저장</label>
  </div>`,
  checkbox: `<div style="display:grid;gap:0.5rem;text-align:left;white-space:nowrap;flex:none">
    <label style="white-space:nowrap"><input type="checkbox" class="hkui-checkbox" checked tabindex="-1" /> 주간 요약 받기</label>
    <label style="white-space:nowrap"><input type="checkbox" class="hkui-checkbox" tabindex="-1" /> 댓글 알림</label>
  </div>`,
  skeleton: `<div style="width:14rem;flex:none;padding:0.75rem;border-radius:var(--hkui-sys-radius-m);border:1px solid var(--hkui-sys-color-surface-border);background:var(--hkui-sys-color-surface-default);display:grid;gap:0.5rem">
    <div style="display:flex;align-items:center;gap:0.5rem">
      <span class="hkui-skeleton" style="width:2rem;height:2rem;border-radius:9999px;flex:none"></span>
      <div style="display:grid;gap:0.3rem;flex:1">
        <span class="hkui-skeleton" style="height:0.55rem;width:68%"></span>
        <span class="hkui-skeleton" style="height:0.45rem;width:45%"></span>
      </div>
    </div>
    <span class="hkui-skeleton" style="height:0.5rem;width:92%"></span>
  </div>`,
  "chat-thread": `<div style="width:16rem;flex:none;padding:0.75rem;border-radius:var(--hkui-sys-radius-m);border:1px solid var(--hkui-sys-color-surface-border);background:var(--hkui-sys-color-surface-default);display:grid;gap:0.5rem;text-align:left">
    <div style="justify-self:end;padding:0.375rem 0.625rem;border-radius:0.625rem;background:var(--hkui-sys-color-neutral-fill-quiet);font-size:0.75rem;color:var(--hkui-sys-color-text-normal)">오늘 일정 요약해 줘</div>
    <div style="font-size:0.72rem;color:var(--hkui-sys-color-text-quiet);line-height:1.4">오전 설계 검토와 오후 배포 준비가 예정되어 있습니다.</div>
    <div style="height:1.65rem;border-radius:0.5rem;border:1px solid var(--hkui-sys-color-surface-border);background:var(--hkui-sys-color-surface-lowered)"></div>
  </div>`,
  spinner: `<div style="display:flex;align-items:center;gap:0.75rem">
    <span class="hkui-spinner" data-size="s" aria-hidden="true"></span>
    <span class="hkui-spinner" data-size="m" aria-hidden="true"></span>
    <span class="hkui-spinner" data-size="l" aria-hidden="true"></span>
  </div>`,
};

/** /components/ 디렉토리 카드용 경량 정적 미니 프리뷰를 반환한다. */
export function cardPreviewHtml(slug: Slug): CardPreview {
  const overlay = CARD_OVERLAY_PREVIEWS[slug];
  if (overlay) return overlay;
  const custom = CARD_CUSTOM_HTML[slug];
  if (custom) return { html: custom, scale: CARD_SCALES[slug] ?? "normal" };
  const { spec } = SANDBOXES[slug];
  const baseValues: Values = {
    ...defaultValues(spec),
    ...spec.scenes[0].values,
    ...(VALUES[slug] ?? {}),
  };
  const html = renderStatic(slug, baseValues, `dir-card-${slug}`);
  return { html, scale: CARD_SCALES[slug] ?? "normal" };
}

/** 변형 표의 한 줄. label은 줄 이름(색이나 스타일), cells는 크기마다 그린 HTML이다. */
interface VariantRow {
  label: string;
  cells: string[];
}

export interface VariantTable {
  /** 열 이름(크기). 크기가 없는 컴포넌트는 빈 이름 하나다. */
  columns: string[];
  rows: VariantRow[];
}

// 버튼이나 링크를 눌러야 뜨는 컴포넌트는 여는 버튼만 보여 변형 표에 넣지 않는다.
const FLOATING = new Set<Slug>([
  "alert-dialog",
  "bottom-sheet",
  "drawer",
  "dropdown-menu",
  "modal-dialog",
  "page-progress",
  "popover",
  "toast",
  "tooltip",
]);

/**
 * 커스터마이징 페이지 "변형 표"에 놓을 표. 줄은 색(color), 그다음 스타일(variant)이고, 열은 크기(size)다.
 * 값 목록은 디자인 시스템 계약에서 만든 조작을 그대로 쓴다. 셋 다 없는 컴포넌트는 null이다.
 */
export function variantTable(slug: Slug): VariantTable | null {
  if (FLOATING.has(slug)) return null;
  const { spec } = SANDBOXES[slug];
  const control = (name: string) =>
    spec.controls.find((item) => item.kind === "enum" && item.name === name) as
      Extract<(typeof spec.controls)[number], { kind: "enum" }> | undefined;
  const color = control("color");
  const variant = control("variant");
  const size = control("size");
  if (!color && !variant && !size) return null;

  const base = { ...defaultValues(spec), ...spec.scenes[0].values, ...VALUES[slug] };
  delete (base as Values).size;
  const sizes = size?.options ?? [{ value: "", label: "" }];
  // 칸마다 id와 라디오 이름에 줄·열 번호 접두사를 붙여 같은 표의 다른 칸과 엇갈리지 않게 한다.
  const cells = (values: Values, row: number) =>
    sizes.map((option, column) => {
      const cell = { ...base, ...values, ...(size ? { size: option.value } : {}) };
      return renderStatic(slug, cell, `cust-var-${slug}-${row}-${column}`);
    });

  const looks: { label: string; values: Values }[] = [
    ...(color?.options ?? []).map((option) => ({
      label: option.label,
      values: { color: option.value },
    })),
    ...(variant?.options ?? []).map((option) => ({
      label: option.label,
      values: { variant: option.value },
    })),
  ];
  if (!looks.length) looks.push({ label: "기본", values: {} });
  const rows: VariantRow[] = looks.map((look, row) => ({
    label: look.label,
    cells: cells(look.values, row),
  }));
  return { columns: sizes.map((option) => option.label), rows };
}
