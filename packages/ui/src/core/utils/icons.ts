/**
 * 컴포넌트가 기본으로 쓰는 최소 내장 아이콘과 전역 교체 레지스트리.
 *
 * `@haekii-studio/ui`를 설치하지 않아도 날짜·시간 선택기·콜아웃·토스트·셀렉트·콤보박스가 즉시 동작하도록
 * 24×24 Soft Squircle 규격의 초경량 SVG 경로만 내장한다.
 * 앱 진입점에서 `configureIcons()`를 호출하면 Solar·Lucide 등 원하는 SVG나
 * `duotone`·`solid` 표현으로 모든 컴포넌트의 기본 아이콘을 일괄 바꿀 수 있다.
 *
 * @example
 * ```ts
 * import { configureIcons, getIconSvg } from "@haekii-studio/ui/core/icons";
 *
 * // 모든 기본 내장 아이콘을 Soft Duotone으로 전환한다.
 * configureIcons({}, { variant: "duotone" });
 *
 * // 특정 자리만 외부 아이콘 SVG로 바꾼다.
 * configureIcons({
 *   calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">...</svg>',
 * });
 *
 * const markup = getIconSvg("calendar", { className: "hkui-date-picker-icon" });
 * ```
 */

/** 컴포넌트가 기본 내장 아이콘을 요청하는 자리 이름. */
export const ICON_SLOTS = [
  "calendar",
  "clock",
  "close",
  "check",
  "chevron-down",
  "chevron-left",
  "chevron-right",
  "info",
  "success",
  "warning",
  "danger",
] as const;

export type IconSlot = (typeof ICON_SLOTS)[number];

/** 자체 아이콘이 지원하는 세 가지 표현. */
export const ICON_VARIANTS = ["linear", "duotone", "solid"] as const;

export type IconVariant = (typeof ICON_VARIANTS)[number];

interface BuiltinIconData {
  readonly flipRtl?: boolean;
  readonly linear: string;
  readonly duotone?: string;
  readonly solid?: string;
}

const DEFAULT_ICONS: Readonly<Record<IconSlot, BuiltinIconData>> = {
  calendar: {
    linear:
      '<path d="M3 12.75C3 5.7 4.3 4.5 12 4.5s9 1.2 9 8.25-1.3 8.25-9 8.25-9-1.2-9-8.25Z"/><path d="M8 2.75v3M16 2.75v3M3.35 10h17.3"/><path d="M8 14.75h3"/><circle cx="15.5" cy="14.75" r="1.1" fill="currentColor" stroke="none"/>',
    duotone:
      '<path d="M3.2 10.2C3.35 5.45 4.85 4.5 12 4.5s8.65.95 8.8 5.7H3.2Z" fill="currentColor" fill-opacity="0.16" stroke="none"/><path d="M3 12.75C3 5.7 4.3 4.5 12 4.5s9 1.2 9 8.25-1.3 8.25-9 8.25-9-1.2-9-8.25Z"/><path d="M8 2.75v3M16 2.75v3M3.35 10h17.3"/><path d="M8 14.75h3"/><circle cx="15.5" cy="14.75" r="1.1" fill="currentColor" stroke="none"/>',
    solid:
      '<path d="M8 2.5a.85.85 0 0 1 .85.85v1.4h6.3v-1.4a.85.85 0 0 1 1.7 0v1.55C20.25 5.4 21 7.2 21 12.75c0 7.05-1.3 8.25-9 8.25s-9-1.2-9-8.25c0-5.55.75-7.35 4.15-7.85V3.35A.85.85 0 0 1 8 2.5ZM6.5 9a.75.75 0 0 0 0 1.5h11a.75.75 0 0 0 0-1.5h-11ZM8 14a.75.75 0 0 0 0 1.5h3a.75.75 0 0 0 0-1.5H8Zm7.5-.3a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 0 0 0-2.1Z" fill="currentColor" fill-rule="evenodd" stroke="none"/>',
  },
  clock: {
    linear: '<circle cx="12" cy="12" r="9.25"/><path d="M12 7.25v4.75l3.25 2"/>',
    duotone:
      '<circle cx="12" cy="12" r="9.25" fill="currentColor" fill-opacity="0.16" stroke="none"/><circle cx="12" cy="12" r="9.25"/><path d="M12 7.25v4.75l3.25 2"/>',
    solid:
      '<path d="M12 2.75a9.25 9.25 0 1 0 0 18.5 9.25 9.25 0 0 0 0-18.5Zm.8 4.5a.8.8 0 0 0-1.6 0v4.75c0 .27.14.52.36.67l3.25 2a.8.8 0 1 0 .84-1.36L12.8 11.55V7.25Z" fill="currentColor" fill-rule="evenodd" stroke="none"/>',
  },
  close: {
    linear: '<path d="M6.75 6.75 17.25 17.25M17.25 6.75 6.75 17.25"/>',
    solid: '<path d="M6.75 6.75 17.25 17.25M17.25 6.75 6.75 17.25" stroke-width="2"/>',
  },
  check: {
    linear: '<path d="M5 13l3.6 3.6a1.75 1.75 0 0 0 2.52-.08L19 7.5"/>',
    solid: '<path d="M5 13l3.6 3.6a1.75 1.75 0 0 0 2.52-.08L19 7.5" stroke-width="2"/>',
  },
  "chevron-down": {
    linear: '<path d="M6 9.25l4.6 4.6a2 2 0 0 0 2.8 0l4.6-4.6"/>',
    solid: '<path d="M6 9.25l4.6 4.6a2 2 0 0 0 2.8 0l4.6-4.6" stroke-width="2"/>',
  },
  "chevron-left": {
    flipRtl: true,
    linear: '<path d="M14.75 6l-4.6 4.6a2 2 0 0 0 0 2.8l4.6 4.6"/>',
    solid: '<path d="M14.75 6l-4.6 4.6a2 2 0 0 0 0 2.8l4.6 4.6" stroke-width="2"/>',
  },
  "chevron-right": {
    flipRtl: true,
    linear: '<path d="M9.25 6l4.6 4.6a2 2 0 0 1 0 2.8l-4.6 4.6"/>',
    solid: '<path d="M9.25 6l4.6 4.6a2 2 0 0 1 0 2.8l-4.6 4.6" stroke-width="2"/>',
  },
  info: {
    linear:
      '<circle cx="12" cy="12" r="9.25"/><path d="M12 11.75v4.5"/><circle cx="12" cy="8.25" r="1" fill="currentColor" stroke="none"/>',
    duotone:
      '<circle cx="12" cy="12" r="9.25" fill="currentColor" fill-opacity="0.16" stroke="none"/><circle cx="12" cy="12" r="9.25"/><path d="M12 11.75v4.5"/><circle cx="12" cy="8.25" r="1" fill="currentColor" stroke="none"/>',
    solid:
      '<path d="M12 2.75a9.25 9.25 0 1 0 0 18.5 9.25 9.25 0 0 0 0-18.5Zm0 4.45a1.05 1.05 0 1 1 0 2.1 1.05 1.05 0 0 1 0-2.1Zm0 3.8a.8.8 0 0 1 .8.8v4.2a.8.8 0 0 1-1.6 0v-4.2a.8.8 0 0 1 .8-.8Z" fill="currentColor" fill-rule="evenodd" stroke="none"/>',
  },
  success: {
    linear:
      '<circle cx="12" cy="12" r="9.25"/><path d="M8.25 12.4l1.95 1.95a1.15 1.15 0 0 0 1.65-.04l3.9-4.31"/>',
    duotone:
      '<circle cx="12" cy="12" r="9.25" fill="currentColor" fill-opacity="0.16" stroke="none"/><circle cx="12" cy="12" r="9.25"/><path d="M8.25 12.4l1.95 1.95a1.15 1.15 0 0 0 1.65-.04l3.9-4.31"/>',
    solid:
      '<path d="M12 2.75a9.25 9.25 0 1 0 0 18.5 9.25 9.25 0 0 0 0-18.5Zm4.15 6.4a.78.78 0 0 0-1.12-1.08l-4.3 4.48-1.56-1.56a.78.78 0 1 0-1.1 1.1l2.12 2.12a.78.78 0 0 0 1.12-.02l4.84-5.04Z" fill="currentColor" fill-rule="evenodd" stroke="none"/>',
  },
  warning: {
    linear:
      '<path d="M9.55 5.35C10.63 3.45 13.37 3.45 14.45 5.35l6.15 10.75C21.66 17.95 20.32 20.25 18.15 20.25H5.85C3.68 20.25 2.34 17.95 3.4 16.1L9.55 5.35Z"/><path d="M12 9.25v3.75"/><circle cx="12" cy="16.25" r="1" fill="currentColor" stroke="none"/>',
    duotone:
      '<path d="M9.55 5.35C10.63 3.45 13.37 3.45 14.45 5.35l6.15 10.75C21.66 17.95 20.32 20.25 18.15 20.25H5.85C3.68 20.25 2.34 17.95 3.4 16.1L9.55 5.35Z" fill="currentColor" fill-opacity="0.16" stroke="none"/><path d="M9.55 5.35C10.63 3.45 13.37 3.45 14.45 5.35l6.15 10.75C21.66 17.95 20.32 20.25 18.15 20.25H5.85C3.68 20.25 2.34 17.95 3.4 16.1L9.55 5.35Z"/><path d="M12 9.25v3.75"/><circle cx="12" cy="16.25" r="1" fill="currentColor" stroke="none"/>',
    solid:
      '<path d="M9.55 5.35C10.63 3.45 13.37 3.45 14.45 5.35l6.15 10.75C21.66 17.95 20.32 20.25 18.15 20.25H5.85C3.68 20.25 2.34 17.95 3.4 16.1L9.55 5.35ZM12 8.75a.8.8 0 0 0-.8.8v3.4a.8.8 0 0 0 1.6 0v-3.4a.8.8 0 0 0-.8-.8Zm0 6.5a1.05 1.05 0 1 0 0 2.1 1.05 1.05 0 0 0 0-2.1Z" fill="currentColor" fill-rule="evenodd" stroke="none"/>',
  },
  danger: {
    linear:
      '<circle cx="12" cy="12" r="9.25"/><path d="M12 7.75v4.5"/><circle cx="12" cy="15.75" r="1" fill="currentColor" stroke="none"/>',
    duotone:
      '<circle cx="12" cy="12" r="9.25" fill="currentColor" fill-opacity="0.16" stroke="none"/><circle cx="12" cy="12" r="9.25"/><path d="M12 7.75v4.5"/><circle cx="12" cy="15.75" r="1" fill="currentColor" stroke="none"/>',
    solid:
      '<path d="M12 2.75a9.25 9.25 0 1 0 0 18.5 9.25 9.25 0 0 0 0-18.5Zm0 4.5a.8.8 0 0 1 .8.8v4.2a.8.8 0 0 1-1.6 0v-4.2a.8.8 0 0 1 .8-.8Zm0 7.45a1.05 1.05 0 1 1 0 2.1 1.05 1.05 0 0 1 0-2.1Z" fill="currentColor" fill-rule="evenodd" stroke="none"/>',
  },
};

export interface ConfigureIconsOptions {
  /** 기본 내장 아이콘의 표현(`linear` · `duotone` · `solid`). */
  variant?: IconVariant;
}

export interface GetIconSvgOptions {
  /** 이번 호출에서만 쓸 표현. 생략하면 전역 설정(`linear` 기본)을 따른다. */
  variant?: IconVariant;
  /** 바깥 `<svg>`에 붙일 클래스 이름. */
  className?: string;
}

/** 상태 색에 맞춰 컴포넌트가 고르는 기본 아이콘. 중립(`neutral`)에는 기본 아이콘이 없다. */
const STATUS_ICON_SLOTS: Readonly<Record<string, IconSlot>> = {
  brand: "info",
  info: "info",
  success: "success",
  warning: "warning",
  danger: "danger",
};

/**
 * 콜아웃·토스트가 상태 색(`brand` · `info` · `success` · `warning` · `danger`)에 맞춰 쓸 기본 아이콘 자리를 돌려준다.
 * `neutral`이나 알 수 없는 값이면 `undefined`다.
 */
export function getStatusIconSlot(color: string | undefined): IconSlot | undefined {
  return color ? STATUS_ICON_SLOTS[color] : undefined;
}

type IconListener = () => void;

const overrides = new Map<IconSlot, string>();
const listeners = new Set<IconListener>();
let currentVariant: IconVariant = "linear";

function notify() {
  for (const listener of listeners) listener();
}

function escapeAttr(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

/**
 * 전역 기본 아이콘을 바꾸거나 기본 내장 아이콘의 표현(`linear` · `duotone` · `solid`)을 고른다.
 * 각 자리에는 완성된 `<svg>…</svg>` 문자열이나 24×24 기준 안쪽 SVG 경로 문자열을 넘긴다.
 * 값에 `undefined`를 넘기면 해당 자리만 기본 내장 아이콘으로 되돌린다.
 */
export function configureIcons(
  icons: Partial<Record<IconSlot, string | undefined>>,
  options?: ConfigureIconsOptions,
) {
  for (const [slot, value] of Object.entries(icons) as [IconSlot, string | undefined][]) {
    if (value === undefined) overrides.delete(slot);
    else overrides.set(slot, value.trim());
  }
  if (options?.variant) currentVariant = options.variant;
  notify();
}

/** 전역 아이콘 설정을 모두 지우고 기본 내장(`linear`) 상태로 되돌린다. */
export function resetIcons() {
  overrides.clear();
  currentVariant = "linear";
  notify();
}

/** 현재 전역 기본 내장 아이콘 표현을 돌려준다. */
export function getIconVariant(): IconVariant {
  return currentVariant;
}

/**
 * 전역 아이콘 설정이 바뀔 때 알림을 받는다.
 * 돌려주는 해제 함수를 호출해 구독을 끝낸다.
 */
export function subscribeIcons(listener: IconListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** 지정한 자리의 기본 내장 SVG 안쪽 경로 문자열을 돌려준다. */
export function getDefaultIconBody(slot: IconSlot, variant: IconVariant = currentVariant): string {
  const entry = DEFAULT_ICONS[slot];
  if (variant === "duotone") return entry.duotone ?? entry.linear;
  if (variant === "solid") return entry.solid ?? entry.linear;
  return entry.linear;
}

/**
 * 지정한 자리의 완성된 `<svg>…</svg>` 문자열을 돌려준다.
 * `configureIcons()`로 등록한 값이 있으면 그 SVG를 쓰고, 없으면 기본 내장 Soft Squircle 아이콘을 낸다.
 */
export function getIconSvg(slot: IconSlot, options?: GetIconSvgOptions): string {
  const className = options?.className;
  const custom = overrides.get(slot);

  if (custom) {
    if (/^<svg\b/i.test(custom)) {
      return custom.replace(/^<svg\b([^>]*)>/i, (_, rawAttrs: string) => {
        let attrs = rawAttrs;
        if (className) {
          if (/\bclass=(["'])(.*?)\1/i.test(attrs)) {
            attrs = attrs.replace(
              /\bclass=(["'])(.*?)\1/i,
              (__, q: string, existing: string) =>
                `class=${q}${existing} ${escapeAttr(className)}${q}`,
            );
          } else {
            attrs += ` class="${escapeAttr(className)}"`;
          }
        }
        if (!/\baria-hidden=/i.test(attrs)) attrs += ' aria-hidden="true"';
        if (!/\bfocusable=/i.test(attrs)) attrs += ' focusable="false"';
        return `<svg${attrs}>`;
      });
    }
    const cls = className ? ` class="${escapeAttr(className)}"` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"${cls} aria-hidden="true" focusable="false">${custom}</svg>`;
  }

  const variant = options?.variant ?? currentVariant;
  const entry = DEFAULT_ICONS[slot];
  const body = getDefaultIconBody(slot, variant);
  const cls = className ? ` class="${escapeAttr(className)}"` : "";
  const rtl = entry.flipRtl ? ' data-flip-rtl=""' : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"${cls}${rtl} aria-hidden="true" focusable="false">${body}</svg>`;
}
