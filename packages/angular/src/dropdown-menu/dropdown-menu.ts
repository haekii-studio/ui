import {
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from "@angular/core";
import { DomSanitizer, type SafeHtml } from "@angular/platform-browser";
import {
  applySheetPositionerProps,
  attachPopupSheetGestures,
  isNarrowViewport,
  resolvePresentation,
  subscribeNarrowViewport,
} from "@haekii-studio/ui/core/adaptive-presentation";
import {
  connect,
  DROPDOWN_MENU_DEFAULTS,
  DROPDOWN_MENU_POSITIONING,
  machine,
} from "@haekii-studio/ui/core/dropdown-menu";
import { attachOutsideScrollDismiss } from "@haekii-studio/ui/core/overlay-dismiss";
import type { Contract } from "@haekii-studio/ui/contract";
import { createZagMachine, HkuiSpread } from "../shared/zag";

type ButtonContract = Contract["button"];

/** 메뉴 항목 하나. 구분선은 "separator"로 적는다. */
export interface DropdownMenuItem {
  value: string;
  label: string;
  /** 삭제처럼 되돌리기 어려운 동작이면 "danger" */
  color?: "danger";
  disabled?: boolean;
  /** 항목 앞 아이콘으로 쓸 SVG 문자열. 믿을 수 있는 값만 넘긴다 */
  icon?: string;
  /** 항목 뒤에 보일 단축키 안내(예: "⌘S"). 실제 키 연결은 쓰는 쪽이 맡는다 */
  shortcut?: string;
}

let nextId = 0;

/**
 * 드롭다운 메뉴. 버튼을 누르면 펼쳐지는 동작 목록이다. 생김새는 디자인 시스템 CSS(.hkui-dropdown-menu)가,
 * 열고 닫기·위치 계산·방향키 이동·글자로 찾기·ARIA 연결은 `@haekii-studio/ui`의 Zag.js 메뉴 기계가 맡는다.
 * React와 같은 기계와 같은 마크업이다.
 *
 * @example
 * ```html
 * <hkui-dropdown-menu label="작업" [items]="actions" (itemSelected)="run($event)" />
 * ```
 */
@Component({
  selector: "hkui-dropdown-menu",
  imports: [HkuiSpread],
  host: { style: "display: contents" },
  template: `
    <div class="hkui-dropdown-menu">
      <button
        type="button"
        class="hkui-button"
        [attr.data-variant]="variant()"
        [attr.data-size]="size() ?? null"
        [hkuiSpread]="parts()?.trigger"
      >
        {{ label() }}
      </button>
      <div class="hkui-dropdown-menu-positioner" [hkuiSpread]="parts()?.positioner">
        <div
          class="hkui-dropdown-menu-content"
          [attr.data-material]="material() || null"
          [attr.data-depth]="depth() || null"
          hidden
          [hkuiSpread]="parts()?.content"
        >
          @for (entry of items(); track $index) {
            @if (entry === "separator") {
              <div class="hkui-dropdown-menu-separator" [hkuiSpread]="parts()?.separator"></div>
            } @else {
              <div
                class="hkui-dropdown-menu-item"
                [attr.data-value]="entry.value"
                [attr.data-color]="entry.color ?? null"
                [hkuiSpread]="parts()?.items?.get(entry.value)"
              >
                @if (entry.icon || entry.shortcut) {
                  @if (entry.icon) {
                    <span
                      class="hkui-dropdown-menu-icon"
                      aria-hidden="true"
                      [innerHTML]="trust(entry.icon)"
                    ></span>
                  }
                  <span class="hkui-dropdown-menu-label">{{ entry.label }}</span>
                  @if (entry.shortcut) {
                    <span class="hkui-dropdown-menu-shortcut">{{ entry.shortcut }}</span>
                  }
                } @else {
                  {{ entry.label }}
                }
              </div>
            }
          }
        </div>
      </div>
    </div>
  `,
})
export class HkuiDropdownMenu {
  /** 여는 버튼의 텍스트 */
  readonly label = input.required<string>();
  /** 메뉴 항목. 구분선 자리에는 "separator"를 둔다 */
  readonly items = input.required<(DropdownMenuItem | "separator")[]>();
  /**
   * 여는 버튼의 스타일
   * @default "outlined"
   */
  readonly variant = input<ButtonContract["variant"]>("outlined");
  /**
   * 여는 버튼의 크기
   * @default "m"
   */
  readonly size = input<ButtonContract["size"]>();
  /** 메뉴 면의 재질. 생략하면 테마 재질을 따른다 */
  readonly material = input<Contract["dropdownMenu"]["material"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<Contract["dropdownMenu"]["depth"]>();
  /**
   * 표시 방식. auto는 좁은 화면(<= 767px)에서 하단 시트로 바뀐다
   * @default "auto"
   */
  readonly presentation = input<Contract["dropdownMenu"]["presentation"]>();
  /** 항목을 고를 때. 고른 항목의 값을 보낸다 */
  readonly itemSelected = output<string>();

  private readonly machineId = `hkui-dropdown-menu-${++nextId}`;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly sanitizer = inject(DomSanitizer);
  private readonly narrow = signal(isNarrowViewport());
  private readonly isSheet = computed(
    () => resolvePresentation(this.presentation(), this.narrow()) === "sheet",
  );
  /** 쓰는 쪽이 믿고 넘긴 아이콘 SVG는 정화를 건너뛴다. 같은 문자열이면 같은 값을 돌려준다. */
  private readonly trusted = new Map<string, SafeHtml>();

  private readonly api = createZagMachine(
    machine,
    (service, normalize) => connect(service, normalize),
    () => ({
      ...DROPDOWN_MENU_DEFAULTS,
      positioning: this.isSheet()
        ? { ...DROPDOWN_MENU_POSITIONING, applyStyles: false, listeners: false }
        : DROPDOWN_MENU_POSITIONING,
      id: this.machineId,
      onSelect: ({ value }) => this.itemSelected.emit(value),
    }),
  ).api;

  constructor() {
    inject(DestroyRef).onDestroy(subscribeNarrowViewport((value) => this.narrow.set(value)));

    effect((onCleanup) => {
      const api = this.api();
      const isSheet = this.isSheet();
      if (!api?.open) return;
      if (isSheet) {
        const positioner = this.host.querySelector<HTMLElement>(".hkui-dropdown-menu-positioner");
        const content = this.host.querySelector<HTMLElement>(".hkui-dropdown-menu-content");
        if (!positioner || !content) return;
        const detach = attachPopupSheetGestures(positioner, content, () => api.setOpen(false));
        onCleanup(detach);
        return;
      }
      const detach = attachOutsideScrollDismiss(
        () => this.host.querySelector(".hkui-dropdown-menu-content"),
        () => api.setOpen(false),
      );
      onCleanup(detach);
    });
  }

  /** 요소마다 입힐 zag 속성. 기계 상태나 항목이 바뀔 때만 다시 만든다. */
  protected readonly parts = computed(() => {
    const api = this.api();
    if (!api) return undefined;
    const isSheet = this.isSheet();
    const items = new Map<string, ReturnType<typeof api.getItemProps>>();
    for (const entry of this.items())
      if (entry !== "separator")
        items.set(
          entry.value,
          api.getItemProps({ value: entry.value, disabled: Boolean(entry.disabled) }),
        );
    return {
      trigger: api.getTriggerProps(),
      positioner: applySheetPositionerProps(api.getPositionerProps(), isSheet, api.open, {
        lockScroll: true,
      }),
      content: api.getContentProps(),
      separator: api.getSeparatorProps(),
      items,
    };
  });

  protected trust(markup: string): SafeHtml {
    let html = this.trusted.get(markup);
    if (!html) {
      html = this.sanitizer.bypassSecurityTrustHtml(markup);
      this.trusted.set(markup, html);
    }
    return html;
  }
}
