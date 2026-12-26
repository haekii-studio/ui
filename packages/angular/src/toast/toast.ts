import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injectable,
  input,
  signal,
  viewChild,
  type OnDestroy,
  type Signal,
} from "@angular/core";
import { getStatusIconSlot } from "@haekii-studio/ui/core/icons";
import {
  connect,
  createHkuiToastStore,
  group,
  machine,
  toZagToastOptions,
  type GroupService,
  type Options,
  type HkuiToastMeta,
} from "@haekii-studio/ui/core/toast";
import type { Contract } from "@haekii-studio/ui/contract";
import { injectIcons } from "../shared/icons";
import { createZagMachine, omitAttrs, HkuiSpread, spreadAttrs } from "../shared/zag";

/** 띄울 토스트 하나. */
export interface ToastOptions {
  /** 무엇이 일어났는지 한 줄로 */
  title: string;
  /** 덧붙일 설명 */
  description?: string;
  /**
   * 결과의 성격(색). 실패처럼 바로잡아야 할 결과는 "danger"이고 스크린 리더가 바로 읽는다
   * @default "neutral"
   */
  color?: Contract["toast"]["color"];
  /** 면의 재질. 생략하면 테마 재질을 따른다 */
  material?: Contract["toast"]["material"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: Contract["toast"]["depth"];
  /**
   * 제목 앞 아이콘. 믿을 수 있는 SVG 문자열을 주면 그 아이콘을, false면 아이콘 없이 띄운다.
   * 생략하면 색에 맞는 기본 아이콘(brand·info 정보 · success · warning · danger)을 쓰고, neutral은 아이콘이 없다
   */
  icon?: string | false;
  /** 되돌리기 같은 동작 하나. 누르면 토스트도 닫힌다 */
  action?: { label: string; onClick: () => void };
  /** 스스로 닫히기까지 걸리는 시간(ms). 0이면 닫기 버튼으로만 닫힌다. 기본 5000 */
  duration?: number;
}

/** 알림판 저장소에 든 토스트 하나(zag 토스트 기계에 넘길 값). */
type ToastData = Options<string> & { id: string };

/**
 * 토스트를 띄우고 닫는 서비스. 앱 어디서든 주입해 show()를 부르면 `<hkui-toaster>`가 그린다.
 * 토스트는 `@haekii-studio/ui`의 Zag.js 토스트 저장소에 담기고, 대기열·남은 시간·멈추기는 그 기계가 맡는다.
 */
@Injectable({ providedIn: "root" })
export class HkuiToastService implements OnDestroy {
  /** 알림판이 읽는 zag 토스트 저장소. */
  readonly store = createHkuiToastStore();
  /** 지금 떠 있는 토스트. 닫는 중인 토스트는 지워질 때까지 남는다. */
  readonly toasts = signal<ToastData[]>([]);
  private readonly unsubscribe = this.store.subscribe(() =>
    this.toasts.set(this.store.getVisibleToasts() as ToastData[]),
  );

  /** 토스트를 띄우고, 닫을 때 쓸 id를 돌려준다. */
  show(options: ToastOptions): string {
    return this.store.create(toZagToastOptions(options));
  }

  /** 토스트를 닫는다. 나가는 움직임을 위해 잠시 뒤에 지운다. */
  dismiss(id: string) {
    this.store.dismiss(id);
  }

  /** 남은 시간을 멈춘다. 알림판에 올려 두거나 초점이 들어가 있는 동안은 알림판이 스스로 멈춘다. */
  pause(id: string) {
    this.store.pause(id);
  }

  /** 멈춘 시간을 다시 센다. */
  resume(id: string) {
    this.store.resume(id);
  }

  ngOnDestroy() {
    this.unsubscribe();
  }
}

/**
 * 토스트 하나(알림판 안 전용). 쌓는 배치·역할·이름은 디자인 시스템 CSS와 알림판이 정하므로 zag의 것 중 일부를 뺀다.
 * 겹쳐 쌓는 절대 위치 좌표와 애니메이션 변수(style)는 .hkui-toaster가 세로 flex로 쌓으므로 쓰지 않는다.
 * 알림판이 이미 aria-live="polite"라 토스트마다 status를 주면 두 번 읽힌다. 위험 토스트만 role="alert"를 준다.
 * 역할이 없는 요소에는 이름(aria-labelledby·aria-describedby)을 붙이지 못한다. 내용은 알림판이 그대로 읽는다.
 * 토스트 면 자체는 Tab 초점을 받지 않는다. 안의 버튼에 초점이 있을 때 Esc로 닫는 것은 그대로 된다.
 */
@Component({
  selector: "div[hkuiToastItem]",
  imports: [HkuiSpread],
  host: {
    class: "hkui-toast",
    "[attr.data-color]": 'color() && color() !== "neutral" ? color() : null',
    "[attr.data-material]": "meta()?.material ?? null",
    "[attr.data-depth]": "meta()?.depth ?? null",
    "[attr.role]": 'color() === "danger" ? "alert" : null',
  },
  template: `
    @if (icon(); as mark) {
      <span class="hkui-toast-icon" aria-hidden="true" [innerHTML]="mark"></span>
    }
    <p class="hkui-toast-title" [hkuiSpread]="parts()?.title">{{ toast().title }}</p>
    @if (toast().description) {
      <p class="hkui-toast-description" [hkuiSpread]="parts()?.description">
        {{ toast().description }}
      </p>
    }
    @if (toast().action; as action) {
      <button
        class="hkui-toast-action hkui-button"
        data-variant="outlined"
        data-size="s"
        [hkuiSpread]="parts()?.action"
      >
        {{ action.label }}
      </button>
    }
    <button
      class="hkui-toast-close"
      [hkuiSpread]="parts()?.close"
      [innerHTML]="closeIcon()"
    ></button>
  `,
})
class HkuiToastItem {
  readonly toast = input.required<ToastData>();
  /** 저장소 순서(새것이 0). */
  readonly index = input.required<number>();
  readonly parent = input.required<GroupService>();

  protected readonly meta = computed(() => this.toast().meta as HkuiToastMeta | undefined);
  protected readonly color = computed(() => this.meta()?.color);

  private readonly icons = injectIcons();
  /** 제목 앞 아이콘. 넘긴 SVG 문자열, 색에 맞는 기본 아이콘 순으로 고르고, false나 neutral이면 없다. */
  protected readonly icon = computed(() => {
    const custom = this.meta()?.icon;
    if (custom) return this.icons.trust(custom);
    if (custom === false) return undefined;
    const slot = getStatusIconSlot(this.color());
    return slot ? this.icons.html(slot) : undefined;
  });
  protected readonly closeIcon = computed(() => this.icons.html("close"));

  private readonly api = createZagMachine(
    machine,
    (service, normalize) => connect(service, normalize),
    () => ({
      ...this.toast(),
      parent: this.parent(),
      index: this.index(),
      translations: { closeTriggerLabel: "알림 닫기" },
    }),
  ).api;

  /** 요소마다 입힐 zag 속성. 기계 상태가 바뀔 때만 다시 만든다. */
  protected readonly parts = computed(() => {
    const api = this.api();
    if (!api) return undefined;
    return {
      root: omitAttrs(api.getRootProps(), [
        "style",
        "role",
        "aria-labelledby",
        "aria-describedby",
        "tabindex",
      ]),
      title: api.getTitleProps(),
      description: api.getDescriptionProps(),
      action: api.getActionTriggerProps(),
      close: api.getCloseTriggerProps(),
    };
  });

  constructor() {
    spreadAttrs(
      inject<ElementRef<HTMLElement>>(ElementRef).nativeElement,
      () => this.parts()?.root,
    );
  }
}

let nextId = 0;

/**
 * 토스트 알림판. 페이지에 하나 두고 HkuiToastService.show()로 결과 알림을 띄운다.
 * 알림판을 처음부터 popover로 띄워 두고 aria-live="polite"를 주어, 첫 토스트도 스크린 리더가 읽는다.
 * 새 토스트는 아래에 쌓이고, 알림판에 마우스를 올리거나 초점이 들어가 있는 동안에는 모든 토스트가 기다린다.
 * 대기열·쌓기·멈추기·닫기는 `@haekii-studio/ui`의 Zag.js 토스트 기계가, 생김새는 디자인 시스템 CSS가 맡는다.
 *
 * @example
 * ```tsx
 * <hkui-toaster />
 * inject(HkuiToastService).show({ title: "문서를 저장했습니다" });
 * ```
 */
@Component({
  selector: "hkui-toaster",
  imports: [HkuiSpread, HkuiToastItem],
  host: { style: "display: contents" },
  template: `
    <section
      #region
      class="hkui-toaster"
      [attr.aria-label]="label()"
      aria-live="polite"
      popover="manual"
      [hkuiSpread]="groupAttrs()"
    >
      @for (item of stack(); track item.toast.id) {
        <div hkuiToastItem [toast]="item.toast" [index]="item.index" [parent]="parent()!"></div>
      }
    </section>
  `,
})
export class HkuiToaster {
  /**
   * 알림판 이름(aria-label)
   * @default "알림"
   */
  readonly label = input("알림");

  private readonly service = inject(HkuiToastService);
  private readonly region = viewChild.required<ElementRef<HTMLElement>>("region");
  private readonly machineId = `hkui-toaster-${++nextId}`;

  private readonly group = createZagMachine(
    group.machine,
    (service, normalize) => group.connect(service, normalize),
    () => ({ id: this.machineId, store: this.service.store }),
  );
  protected readonly parent: Signal<GroupService | undefined> = this.group.service;

  /** 알림판 자리와 쌓는 방향은 .hkui-toaster CSS가 정한다. zag의 고정 좌표·z-index와 단축키가 붙은 이름은 쓰지 않는다. */
  protected readonly groupAttrs = computed(() => {
    const api = this.group.api();
    return api
      ? omitAttrs(api.getGroupProps({ label: this.label() }), ["style", "aria-label"])
      : undefined;
  });

  /** 저장소 순서(새것이 앞)를 뒤집어, 새 토스트가 아래에 오게 한다. 순서(index)는 새것이 0이다. */
  protected readonly stack = computed(() => {
    const toasts = (this.group.api()?.getToasts() ?? []) as ToastData[];
    return toasts.map((toast, index) => ({ toast, index })).reverse();
  });

  constructor() {
    afterNextRender(() => this.region().nativeElement.showPopover());
  }
}
