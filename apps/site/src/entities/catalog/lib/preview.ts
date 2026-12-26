// 카드와 커스터마이징 화면에 놓을 컴포넌트 기본 모습.
// 빌드 시점에 React 어댑터 렌더러를 정적 마크업(.hkui-*)으로 펼쳐 문서에 바로 그린다.
// 코드가 스크립트로 띄우는 컴포넌트(토스트)처럼 마크업만으로 모습이 안 나오는 것은 여기서 따로 적는다.
import { ToastProvider } from "@haekii-studio/ui-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { IconName } from "@/shared/config/site-icons";
import { iconSvg } from "@/shared/lib/icon-svg";
import { SANDBOXES } from "../client";
import { BUTTON_LINK } from "../entries/button/sandbox";
import { defaultValues, stageItems, type Values } from "../model/sandbox";
import { RENDERERS } from "../ui/react-renderers";
import { EXAMPLE_ICONS } from "./example-icons";

type Slug = keyof typeof SANDBOXES;

/** 아이콘 하나를 그린 SVG. */
const iconMarkup = (name: IconName) => {
  const icon = iconSvg(name);
  return `<svg aria-hidden="true" width="1em" height="1em" viewBox="${icon.viewBox}">${icon.body}</svg>`;
};

/** 개요 카드와 커스터마이징 타일이 함께 쓰는 모습. */
const OVERRIDES: Partial<Record<Slug, string>> = {
  toast: `<div class="hkui-toast"><p class="hkui-toast-title">문서를 저장했습니다</p><p class="hkui-toast-description">방금 고친 내용이 반영되었습니다.</p></div>`,
  "page-progress": `<div style="position:relative;transform:translateZ(0);width:100%;max-width:16rem;height:4.25rem;overflow:hidden;border-radius:var(--hkui-sys-radius-m);border:1px solid var(--hkui-sys-color-surface-border);background:var(--hkui-sys-color-surface-default);padding:0.9rem 0.75rem;display:grid;gap:0.45rem;align-content:center"><div class="hkui-page-progress" data-phase="running"><span class="hkui-page-progress-track" aria-hidden="true"><span class="hkui-page-progress-beam"></span></span></div><span style="display:block;width:52%;height:0.45rem;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-normal)"></span><span style="display:block;width:82%;height:0.45rem;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-quiet)"></span></div>`,
};

// 개요 카드의 미니 화면. 페이지 자리를 흐린 줄 몇 개로 그리고, 위에 백드롭과 열린 면을 얹는다.
const stage = (placement: string, panel: string) =>
  `<div class="preview-stage" data-placement="${placement}"><div class="preview-stage-page"><i></i><i></i><i></i></div><div class="preview-stage-backdrop"></div>${panel}</div>`;

const option = (label: string, checked = false) =>
  `<label><input type="checkbox" class="hkui-checkbox" data-size="s"${checked ? " checked" : ""} /> ${label}</label>`;

/**
 * 개요 카드에만 쓰는 모습. 여는 버튼만으로는 무엇인지 알 수 없는 띄우는 컴포넌트를 열린 모습으로 그린다.
 * 커스터마이징 타일은 눌러서 실제로 열어 보도록 여는 버튼을 그대로 둔다.
 */
const PREVIEW_OVERRIDES: Partial<Record<Slug, string>> = {
  ...OVERRIDES,
  popover: `<div class="preview-anchored"><button type="button" class="hkui-button" data-variant="filled" data-size="s">보기 옵션</button><div class="hkui-popover"><p>표시할 열을 고릅니다.</p>${option("담당자", true)}<label><input type="checkbox" role="switch" class="hkui-switch" data-size="s" /> 진행률</label></div></div>`,
  "dropdown-menu": `<div class="preview-anchored"><button type="button" class="hkui-button" data-variant="outlined" data-size="s">작업</button><div class="hkui-dropdown-menu-content" role="menu"><div class="hkui-dropdown-menu-item" role="menuitem">이름 바꾸기</div><div class="hkui-dropdown-menu-item" role="menuitem">복제</div><div class="hkui-dropdown-menu-separator" role="separator"></div><div class="hkui-dropdown-menu-item" role="menuitem" data-color="danger">삭제</div></div></div>`,
  tooltip: `<div class="preview-tooltip"><div class="hkui-tooltip" role="tooltip">이름 바꾸기</div><button type="button" class="hkui-button" data-variant="filled" data-icon-only aria-label="이름 바꾸기">${iconMarkup("edit")}</button></div>`,
  drawer: stage(
    "end",
    `<div class="hkui-drawer"><h2>필터</h2>${option("진행 중", true)}${option("검토 중", true)}${option("완료")}</div>`,
  ),
  "modal-dialog": stage(
    "center",
    `<div class="hkui-modal-dialog" data-size="s"><h2>이름 바꾸기</h2><input class="hkui-text-field" data-size="s" value="분기 계획" aria-label="이름" /><footer><button type="button" class="hkui-button" data-variant="outlined" data-size="s">취소</button><button type="button" class="hkui-button" data-size="s">저장</button></footer></div>`,
  ),
  "alert-dialog": stage(
    "center",
    `<div class="hkui-alert-dialog" role="alertdialog"><h2>프로젝트를 삭제할까요?</h2><p>삭제한 프로젝트는 되돌릴 수 없습니다.</p><footer><button type="button" class="hkui-button" data-variant="outlined" data-size="s">취소</button><button type="button" class="hkui-button" data-color="danger" data-size="s">삭제</button></footer></div>`,
  ),
  "bottom-sheet": stage(
    "bottom",
    `<div class="hkui-bottom-sheet"><div class="hkui-bottom-sheet-body"><h2>공유 방법</h2><button type="button" class="hkui-button" data-variant="plain" data-size="s">링크 복사</button><button type="button" class="hkui-button" data-variant="plain" data-size="s">메일로 보내기</button></div></div>`,
  ),
};

/** 카드 칸에 맞추려고 첫 프리셋 위에 덮는 값. */
const VALUES: Partial<Record<Slug, Values>> = {
  callout: { size: "s" },
  "empty-state": { size: "s" },
  divider: { label: true },
  table: { size: "s", compact: true },
  "sidebar-navigation": { compact: true, badges: true },
  "time-picker": { value: "09:30" },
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

/** 개요 카드가 격자에서 차지하는 칸. wide는 가로 두 칸, tall은 세로 두 칸이다. 적지 않은 컴포넌트는 한 칸이다. */
export type PreviewSpan = "wide" | "tall";

/**
 * 개요 카드의 칸과, 그 칸에 맞춰 첫 프리셋 위에 더 덮는 값. 생김새가 넓거나 긴 컴포넌트를 실제 비율에 가깝게 보인다.
 * 세 열에서 분류마다 빈칸이 남지 않도록 칸을 고른다. 개요는 분류마다 세로 두 칸 카드를 앞에 둔다.
 * 값은 개요 카드에만 쓰고 변형 표에는 쓰지 않는다(날짜 선택기의 인라인 달력은 스타일·크기를 보이지 않는다).
 */
const CARDS: Partial<Record<Slug, { span: PreviewSpan; values?: Values }>> = {
  "sidebar-navigation": { span: "tall" },
  breadcrumb: { span: "wide" },
  tabs: { span: "wide" },
  card: { span: "tall" },
  table: { span: "wide", values: { size: "s", compact: false } },
  divider: { span: "wide" },
  "empty-state": { span: "tall" },
  callout: { span: "wide" },
  "segmented-control": { span: "wide" },
  "text-field": { span: "wide" },
  field: { span: "wide" },
  textarea: { span: "wide" },
  "date-picker": { span: "tall", values: { inline: true } },
  "bottom-sheet": { span: "wide" },
  toast: { span: "wide" },
  "chat-thread": { span: "tall" },
  "chat-message": { span: "wide" },
  "chat-composer": { span: "wide" },
  "work-log": { span: "wide" },
};

export const previewSpan = (slug: Slug): PreviewSpan | undefined => CARDS[slug]?.span;

export function previewHtml(slug: Slug) {
  const override = PREVIEW_OVERRIDES[slug];
  if (override) return override;
  const { spec } = SANDBOXES[slug];
  const values = {
    ...defaultValues(spec),
    ...spec.scenes[0].values,
    ...VALUES[slug],
    ...CARDS[slug]?.values,
  };
  return renderStatic(slug, values, `preview-${slug}`);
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
