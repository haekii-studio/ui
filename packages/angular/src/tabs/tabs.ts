import {
  booleanAttribute,
  computed,
  contentChildren,
  Directive,
  ElementRef,
  inject,
  input,
  model,
  type Signal,
} from "@angular/core";
import { connect, machine, TABS_DEFAULTS } from "@haekii-studio/ui/core/tabs";
import type { Contract } from "@haekii-studio/ui/contract";
import type { Attrs } from "@zag-js/vanilla";
import { createZagMachine, spreadAttrs } from "../shared/zag";

type TabsContract = Contract["tabs"];

/** 탭 상태 기계에서 형제 디렉티브가 읽는 속성 생성기. */
interface TabsMachineApi {
  getListProps(): Attrs;
  getTriggerProps(props: { value: string; disabled?: boolean }): Attrs;
  getContentProps(props: { value: string }): Attrs;
}

let nextId = 0;

/**
 * 탭. 원래 div 요소에 붙여 디자인 시스템 CSS(.hkui-tabs)의 탭 묶음으로 만든다.
 * 안의 탭 목록(hkuiTabsList)·탭(hkuiTabsTab)·패널(hkuiTabsPanel)을 value로 잇고, 고른 탭의 패널만 보인다.
 * 방향키·Home·End로 탭 사이를 옮기며 바로 고르고, 비활성 탭은 건너뛴다. 패널을 두지 않으면 탭 목록만 쓴다.
 * 키보드 이동·고르기·ARIA 연결은 `@haekii-studio/ui`의 Zag.js 탭 기계가 맡는다. React와 같은 기계다.
 *
 * @example
 * ```html
 * <div hkuiTabs label="문서 보기" [(value)]="view">
 *   <div hkuiTabsList>
 *     <button hkuiTabsTab value="overview">개요</button>
 *     <button hkuiTabsTab value="activity">활동</button>
 *   </div>
 *   <div hkuiTabsPanel value="overview">프로젝트 목표와 일정을 확인합니다.</div>
 *   <div hkuiTabsPanel value="activity">최근 변경 기록을 시간순으로 봅니다.</div>
 * </div>
 * ```
 */
@Directive({
  selector: "div[hkuiTabs]",
  host: {
    class: "hkui-tabs",
    "[attr.data-variant]": "variant() ?? null",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-orientation]": "orientation() ?? null",
    "[attr.data-depth]": "depth() || null",
  },
})
export class HkuiTabs {
  /** 고른 탭의 값. [(value)]로 주고받는다. 없으면 처음 쓸 수 있는 탭 */
  readonly value = model<string>();
  /** 탭 목록의 이름(aria-label) */
  readonly label = input<string>();
  /**
   * 스타일
   * @default "plain"
   */
  readonly variant = input<TabsContract["variant"]>();
  /**
   * 크기
   * @default "m"
   */
  readonly size = input<TabsContract["size"]>();
  /**
   * 탭 목록 방향
   * @default "horizontal"
   */
  readonly orientation = input<TabsContract["orientation"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<TabsContract["depth"]>();

  readonly baseId = `hkui-tabs-${++nextId}`;
  readonly tabs = contentChildren(HkuiTabsTab, { descendants: true });
  private readonly panels = contentChildren(HkuiTabsPanel, { descendants: true });
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** 고른 값. 주지 않았으면 처음 쓸 수 있는 탭의 값이다. */
  readonly selected = computed(
    () =>
      this.value() ??
      this.tabs()
        .find((tab) => !tab.disabled())
        ?.value(),
  );

  /** Tab으로 목록에 들어올 때 초점을 받는 탭. 고른 탭이 없거나 막혀 있으면 처음 쓸 수 있는 탭이다. */
  readonly focusable = computed(() => {
    const enabled = this.tabs().filter((tab) => !tab.disabled());
    return enabled.find((tab) => tab.value() === this.selected()) ?? enabled[0];
  });

  /** 탭 상태 기계의 화면 속성 묶음. 목록·탭·패널 디렉티브가 읽어 자기 요소에 입힌다. */
  readonly api: Signal<TabsMachineApi | undefined> = createZagMachine(
    machine,
    (service, normalize) => connect(service, normalize),
    () => ({
      ...TABS_DEFAULTS,
      id: this.baseId,
      // 탭·패널 id는 이 디렉티브가 정한다. zag는 이 id로 탭을 찾아 초점을 옮긴다.
      ids: {
        trigger: (value: string) => this.tabId(value) ?? "",
        content: (value: string) => this.panelId(value) ?? "",
      },
      // 지울 때도 null로 넘겨야 기계가 이전 값에 합치지 않는다.
      value: this.selected() ?? null,
      orientation:
        this.orientation() === "vertical" ? ("vertical" as const) : ("horizontal" as const),
      // 오른쪽에서 왼쪽으로 쓰는 문서에서는 좌우 방향키가 뒤바뀐다.
      dir: getComputedStyle(this.host).direction === "rtl" ? ("rtl" as const) : ("ltr" as const),
      translations: { listLabel: this.label() },
      onValueChange: ({ value }) => {
        if (value !== null && value !== this.value()) this.value.set(value);
      },
    }),
  ).api;

  tabId(value: string | undefined) {
    const index = this.tabs().findIndex((tab) => tab.value() === value);
    return index < 0 ? null : `${this.baseId}-tab-${index}`;
  }

  panelId(value: string | undefined) {
    const index = this.tabs().findIndex((tab) => tab.value() === value);
    const hasPanel = this.panels().some((panel) => panel.value() === value);
    return index < 0 || !hasPanel ? null : `${this.baseId}-panel-${index}`;
  }

  select(tab: HkuiTabsTab) {
    const value = tab.value();
    if (!tab.disabled() && value !== undefined) this.value.set(value);
  }
}

/** 탭 목록. hkuiTabs 안의 요소에 붙여 탭을 담는 목록(role="tablist")으로 만들고 방향키 이동을 맡는다. */
@Directive({
  selector: "[hkuiTabsList]",
  host: { class: "hkui-tabs-list" },
})
export class HkuiTabsList {
  protected readonly tabs = inject(HkuiTabs);

  constructor() {
    spreadAttrs(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, () => {
      const api = this.tabs.api();
      if (!api) return undefined;
      return {
        ...api.getListProps(),
        // 가로가 기본 방향이므로 세로일 때만 알린다.
        "aria-orientation": this.tabs.orientation() === "vertical" ? "vertical" : undefined,
      };
    });
  }
}

/** 탭 하나. hkuiTabsList 안의 button에 붙인다. value로 같은 값의 패널과 잇는다. */
@Directive({
  selector: "button[hkuiTabsTab]",
  host: { class: "hkui-tabs-tab" },
})
export class HkuiTabsTab {
  // 연결은 형제 사이에 서로의 값을 읽는다. 아직 값을 받기 전에 다른 쪽이 읽어도 되도록 필수 입력으로 두지 않는다.
  /** 탭 값. 고른 값으로 주고받는다(꼭 준다) */
  readonly value = input<string>();
  /** 비활성. 방향키로 옮길 때 건너뛴다 */
  readonly disabled = input(false, { transform: booleanAttribute });

  protected readonly tabs = inject(HkuiTabs);
  readonly element = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement;

  constructor() {
    spreadAttrs(this.element, () => {
      const api = this.tabs.api();
      const value = this.value();
      if (!api || value === undefined) return undefined;
      return {
        ...api.getTriggerProps({ value, disabled: this.disabled() }),
        // zag는 고른 탭에만 aria-controls를 둔다. 패널이 있는 탭은 모두 자기 패널을 가리키고,
        // 패널이 없는 탭(목록만 쓰는 경우)은 없는 id를 가리키지 않도록 뺀다.
        "aria-controls": this.tabs.panelId(value) ?? undefined,
        // 고른 탭이 없거나 막혀 있으면 처음 쓸 수 있는 탭이 Tab 초점을 받는다.
        tabindex: this.tabs.focusable() === this ? 0 : -1,
      };
    });
  }
}

/** 패널. hkuiTabs 안의 요소에 붙인다. 같은 value의 탭을 고르면 보인다. */
@Directive({
  selector: "[hkuiTabsPanel]",
  host: { class: "hkui-tabs-panel" },
})
export class HkuiTabsPanel {
  /** 이 패널을 보일 탭의 값(꼭 준다) */
  readonly value = input<string>();

  protected readonly tabs = inject(HkuiTabs);

  constructor() {
    spreadAttrs(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, () => {
      const api = this.tabs.api();
      const value = this.value();
      return api && value !== undefined ? api.getContentProps({ value }) : undefined;
    });
  }
}
