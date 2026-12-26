import { NgTemplateOutlet } from "@angular/common";
import {
  afterNextRender,
  Component,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChildren,
} from "@angular/core";
import { DomSanitizer, type SafeHtml } from "@angular/platform-browser";
import {
  HkuiAlertDialog,
  HkuiAvatar,
  HkuiAvatarGroup,
  HkuiBadge,
  HkuiBottomSheet,
  HkuiBreadcrumb,
  HkuiButton,
  HkuiSidebarNavigation,
  HkuiCallout,
  HkuiCard,
  HkuiChatComposer,
  HkuiChatMessage,
  HkuiChatThread,
  HkuiCheckbox,
  HkuiCombobox,
  HkuiDatePicker,
  HkuiTimePicker,
  HkuiDivider,
  HkuiDrawer,
  HkuiDropdownMenu,
  HkuiEmptyState,
  HkuiField,
  HkuiFieldGroup,
  HkuiModalDialog,
  HkuiPageProgress,
  HkuiPopover,
  HkuiProgressBar,
  HkuiRadioGroup,
  HkuiSegmentedControl,
  HkuiSelect,
  HkuiSkeleton,
  HkuiSpinner,
  HkuiSwitch,
  HkuiTable,
  HkuiTabs,
  HkuiTabsList,
  HkuiTabsPanel,
  HkuiTabsTab,
  HkuiTextField,
  HkuiTextarea,
  HkuiToaster,
  HkuiToastService,
  HkuiTooltip,
  HkuiWorkLog,
} from "@haekii-studio/ui-angular";
import { SOLAR_ICONS } from "../dist/solar-icons";
import type { IconName } from "../../site/src/shared/config/site-icons";
import {
  AVATAR_BROKEN,
  AVATAR_GROUP_LABEL,
  AVATAR_PEOPLE,
  AVATAR_PHOTO,
} from "../../site/src/entities/catalog/entries/avatar/sandbox";
import { badgeText } from "../../site/src/entities/catalog/entries/badge/sandbox";
import { breadcrumbEntries } from "../../site/src/entities/catalog/entries/breadcrumb/sandbox";
import {
  SIDEBAR_NAVIGATION_ICONS,
  SIDEBAR_NAVIGATION_TEXT,
  sidebarNavigationData,
} from "../../site/src/entities/catalog/entries/sidebar-navigation/sandbox";
import { TABLE_TEXT, tableData } from "../../site/src/entities/catalog/entries/table/sandbox";
import { TABS_ICONS, tabsData } from "../../site/src/entities/catalog/entries/tabs/sandbox";
import { DIVIDER_TEXT } from "../../site/src/entities/catalog/entries/divider/sandbox";
import { FIELD_OPTIONS, fieldItems } from "../../site/src/entities/catalog/entries/field/sandbox";
import { TEXTAREA_TEXT } from "../../site/src/entities/catalog/entries/textarea/sandbox";
// 사이트 샌드박스와 같은 연결·값을 읽어, 사이트가 보낸 견본 목록을 Angular 어댑터로 그린다.
import { ALERT_DIALOG_TEXT } from "../../site/src/entities/catalog/entries/alert-dialog/sandbox";
import { BOTTOM_SHEET_TEXT } from "../../site/src/entities/catalog/entries/bottom-sheet/sandbox";
import { BUTTON_ICONS, BUTTON_LINK } from "../../site/src/entities/catalog/entries/button/sandbox";
import { CALLOUT_TEXT } from "../../site/src/entities/catalog/entries/callout/sandbox";
import { CARD_MEDIA_STYLE, CARD_TEXT } from "../../site/src/entities/catalog/entries/card/sandbox";
import { COMBOBOX_OPTIONS } from "../../site/src/entities/catalog/entries/combobox/sandbox";
import {
  DATE_PICKER_TEXT,
  datePickerRange,
} from "../../site/src/entities/catalog/entries/date-picker/sandbox";
import {
  TIME_PICKER_TEXT,
  timePickerRange,
} from "../../site/src/entities/catalog/entries/time-picker/sandbox";
import { drawerId } from "../../site/src/entities/catalog/entries/drawer/sandbox";
import {
  EMPTY_STATE_ICONS,
  emptyStateArtPath,
  emptyStateLineScene,
  emptyStateScene2dUri,
  emptyStateText,
} from "../../site/src/entities/catalog/entries/empty-state/sandbox";
import { MENU_ITEMS } from "../../site/src/entities/catalog/entries/dropdown-menu/sandbox";
import { MODAL_DIALOG_TEXT } from "../../site/src/entities/catalog/entries/modal-dialog/sandbox";
import { progressValue } from "../../site/src/entities/catalog/entries/progress-bar/sandbox";
import { pageProgressActive } from "../../site/src/entities/catalog/entries/page-progress/sandbox";
import { skeletonWidth } from "../../site/src/entities/catalog/entries/skeleton/sandbox";
import {
  toastOptions,
  toastText,
  type ToastValues,
} from "../../site/src/entities/catalog/entries/toast/sandbox";
import { POPOVER_BODY } from "../../site/src/entities/catalog/entries/popover/sandbox";
import { RADIO_OPTIONS } from "../../site/src/entities/catalog/entries/radio-group/sandbox";
import { SEGMENT_SETS } from "../../site/src/entities/catalog/entries/segmented-control/sandbox";
import { SELECT_OPTIONS } from "../../site/src/entities/catalog/entries/select/sandbox";
import { CHAT_THREAD_TEXT } from "../../site/src/entities/catalog/entries/chat-thread/sandbox";
import { CHAT_MESSAGE_TEXT } from "../../site/src/entities/catalog/entries/chat-message/sandbox";
import { CHAT_COMPOSER_TEXT } from "../../site/src/entities/catalog/entries/chat-composer/sandbox";
import { WORK_LOG_DATA } from "../../site/src/entities/catalog/entries/work-log/sandbox";
import { connectStage } from "../../site/src/entities/catalog/lib/stage-bridge";
import type { StageDivided, StageItem } from "../../site/src/entities/catalog/model/sandbox";

/**
 * 사이트 컴포넌트 문서의 샌드박스가 iframe으로 띄우는 Angular 무대. 주소의 component가 그릴 컴포넌트를 정한다.
 * 무대 배치(stage.css)와 연결(stage-bridge)은 React 무대와 같은 것을 쓴다.
 */
@Component({
  selector: "hkui-preview",
  imports: [
    NgTemplateOutlet,
    HkuiAlertDialog,
    HkuiAvatar,
    HkuiAvatarGroup,
    HkuiBadge,
    HkuiBottomSheet,
    HkuiBreadcrumb,
    HkuiSidebarNavigation,
    HkuiButton,
    HkuiCallout,
    HkuiCard,
    HkuiChatComposer,
    HkuiChatMessage,
    HkuiChatThread,
    HkuiCheckbox,
    HkuiCombobox,
    HkuiDatePicker,
    HkuiTimePicker,
    HkuiDivider,
    HkuiDrawer,
    HkuiDropdownMenu,
    HkuiEmptyState,
    HkuiField,
    HkuiFieldGroup,
    HkuiModalDialog,
    HkuiPageProgress,
    HkuiPopover,
    HkuiProgressBar,
    HkuiRadioGroup,
    HkuiSegmentedControl,
    HkuiSelect,
    HkuiSkeleton,
    HkuiSpinner,
    HkuiSwitch,
    HkuiTable,
    HkuiTabs,
    HkuiTabsList,
    HkuiTabsPanel,
    HkuiTabsTab,
    HkuiTextField,
    HkuiTextarea,
    HkuiToaster,
    HkuiTooltip,
    HkuiWorkLog,
  ],
  templateUrl: "./preview.html",
})
export class Preview {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly injector = inject(Injector);
  private readonly toasts = inject(HkuiToastService);
  // 띄워 두는 툴팁 견본. 같은 순서로 디렉티브와 그 요소를 함께 찾아, 요소에 data-open-on-render가 있으면 show()를 부른다.
  private readonly tooltips = viewChildren(HkuiTooltip);
  private readonly tooltipHosts = viewChildren(HkuiTooltip, { read: ElementRef });

  protected readonly component = new URLSearchParams(location.search).get("component") ?? "button";
  // 견본 값은 컴포넌트마다 모양이 달라 템플릿에서 이름으로 꺼내 쓴다.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  protected readonly items = signal<{ caption?: StageItem["caption"]; values: any }[]>([]);
  protected readonly spread = signal(false);
  protected readonly divided = signal<StageDivided | undefined>(undefined);

  protected readonly link = BUTTON_LINK;
  protected readonly sets = SEGMENT_SETS;
  protected readonly selectOptions = SELECT_OPTIONS;
  protected readonly comboboxOptions = [...COMBOBOX_OPTIONS];
  protected readonly datePickerText = DATE_PICKER_TEXT;
  protected readonly datePickerRange = datePickerRange;
  protected readonly timePickerText = TIME_PICKER_TEXT;
  protected readonly timePickerRange = timePickerRange;
  protected readonly popoverBody = POPOVER_BODY;
  protected readonly radioOptions = [...RADIO_OPTIONS];
  protected readonly drawerId = drawerId;
  protected readonly modalText = MODAL_DIALOG_TEXT;
  protected readonly menuItems = [...MENU_ITEMS];
  protected readonly progressValue = progressValue;
  protected readonly pageProgressActive = pageProgressActive;
  protected readonly skeletonWidth = skeletonWidth;
  protected readonly toastText = toastText;
  protected readonly alertText = ALERT_DIALOG_TEXT;
  protected readonly sheetText = BOTTOM_SHEET_TEXT;
  protected readonly cardText = CARD_TEXT;
  protected readonly cardMediaStyle = CARD_MEDIA_STYLE;
  protected readonly calloutText: Record<string, { title: string; body: string }> = CALLOUT_TEXT;
  protected readonly badgeText = badgeText;
  protected readonly dividerText = DIVIDER_TEXT;
  protected readonly avatarPeople = [...AVATAR_PEOPLE];
  protected readonly avatarGroupLabel = AVATAR_GROUP_LABEL;
  protected readonly avatarPhoto = AVATAR_PHOTO;
  protected readonly avatarBroken = AVATAR_BROKEN;
  protected readonly textareaText = TEXTAREA_TEXT;
  protected readonly fieldItems = fieldItems;
  protected readonly fieldOptions = FIELD_OPTIONS;
  protected readonly breadcrumbEntries = breadcrumbEntries;
  protected readonly sidebarNavigationData = sidebarNavigationData;
  protected readonly sidebarNavigationText = SIDEBAR_NAVIGATION_TEXT;
  protected readonly tableText = TABLE_TEXT;
  protected readonly tableData = tableData;
  protected readonly tabsData = tabsData;
  protected readonly emptyStateText = emptyStateText;
  protected readonly emptyStateLineScene = emptyStateLineScene;
  protected readonly chatThreadText = CHAT_THREAD_TEXT;
  protected readonly chatMessageText: Record<string, { body: string; footer: string }> =
    CHAT_MESSAGE_TEXT;
  protected readonly chatComposerText = CHAT_COMPOSER_TEXT;
  protected readonly workLogData: Record<
    string,
    { summary: string; items: readonly { label: string; status: string; meta: string }[] }
  > = WORK_LOG_DATA;
  // 빈 상태 일러스트는 angular.json이 @haekii-studio/ui의 crews 폴더를 assets/crews로 옮겨 둔 것을 쓰고, 2D는 data URI를 반환한다.
  protected readonly emptyStateArt = (values: Parameters<typeof emptyStateArtPath>[0]) => {
    const path = emptyStateArtPath(values);
    if (path) return `assets/crews/${path}`;
    return emptyStateScene2dUri(values);
  };
  protected readonly icons = {
    leading: this.icon(BUTTON_ICONS.leading),
    only: this.icon(BUTTON_ICONS.only),
    note: this.icon(BUTTON_ICONS.note),
  };
  // 사이드바 항목 아이콘. 목록 틀(ng-template)의 항목은 타입이 없어 역할 이름을 문자열로 찾는다.
  protected readonly sidebarIcons = Object.fromEntries(
    Object.entries(SIDEBAR_NAVIGATION_ICONS).map(([role, name]) => [role, this.icon(name)]),
  ) as Record<string, { viewBox: string; body: SafeHtml }>;
  protected readonly emptyStateIcon = this.icon(EMPTY_STATE_ICONS.inbox);
  // 탭 아이콘. 사이드바와 같이 역할 이름으로 찾는다.
  protected readonly tabIcons = Object.fromEntries(
    Object.entries(TABS_ICONS).map(([role, name]) => [role, this.icon(name)]),
  ) as Record<string, { viewBox: string; body: SafeHtml }>;

  constructor() {
    // 무대 요소가 그려진 뒤에 연결해야 높이를 잴 수 있다.
    queueMicrotask(() =>
      connectStage(this.component, (items: StageItem[], rendered: () => void, divided) => {
        this.spread.set(items.some((item) => item.caption));
        this.divided.set(divided);
        // 알림판 서비스는 다시 그려도 남으므로, 조작이 바뀌면 앞서 띄운 토스트를 걷어 낸다.
        for (const toast of this.toasts.toasts()) this.toasts.dismiss(toast.id);
        this.items.set(items);
        // 열어 두는 견본(팝오버·드로어)은 그려진 뒤 연다.
        afterNextRender(
          () => {
            // 팝오버는 여는 버튼을 누른다. 스크립트로 showPopover()를 부르면 버튼이 면의 기준점이 되지 않는다.
            // 메뉴처럼 버튼을 안에 그리는 컴포넌트는 그 안의 버튼을 누른다.
            // 다시 그려도 같은 요소가 남으므로, 이미 열려 있으면 그대로 둔다.
            for (const target of document.querySelectorAll<HTMLElement>("[data-open-on-render]")) {
              if (target instanceof HTMLDialogElement) {
                if (!target.open) {
                  // 뒤 화면을 함께 쓰는 시트는 모달이 아니라 그냥 연다.
                  if (target.hasAttribute("data-non-modal")) target.show();
                  else target.showModal();
                }
              } else if (target.hasAttribute("popovertarget")) {
                const panel = document.getElementById(target.getAttribute("popovertarget") ?? "");
                if (!panel?.matches(":popover-open")) target.click();
              } else if (target.dataset["openBy"] === "focus") {
                // 툴팁은 키보드 초점이 가면 뜬다. 페이지의 초점을 옮기지 않도록 디렉티브의 show()로 띄운다.
                const index = this.tooltipHosts().findIndex(
                  (host) => host.nativeElement === target,
                );
                this.tooltips()[index]?.show();
              } else if (target instanceof HTMLButtonElement) {
                target.click();
              } else {
                const button = target.querySelector("button");
                if (button?.getAttribute("aria-expanded") !== "true") button?.click();
              }
            }
            // 다 그렸으니 부모에 알린다. 부모는 이 신호를 받고 나서 Angular 무대로 바꿔 보인다.
            rendered();
          },
          { injector: this.injector },
        );
      }),
    );
  }

  protected showToast(values: ToastValues) {
    this.toasts.show(toastOptions(values));
  }

  /** 뒤 화면을 함께 쓰는 시트를 연다. command로는 모달만 열 수 있어 버튼이 직접 show()를 부른다. */
  protected openSheet(id: string) {
    (document.getElementById(id) as HTMLDialogElement | null)?.show();
  }

  /** 펼쳐 놓은 여러 다이얼로그가 id를 겹치지 않게 순서를 붙인 문구를 돌려 준다. */
  protected dialogText<T extends { id: string; bodyId?: string }>(
    text: T,
    spread: boolean,
    index: number,
  ): T {
    if (!spread) return text;
    return {
      ...text,
      id: `${text.id}-${index}`,
      ...(text.bodyId ? { bodyId: `${text.bodyId}-${index}` } : {}),
    } as T;
  }

  /**
   * 사이트와 같은 Solar 선 스타일 아이콘(@iconify-json/solar, CC BY 4.0).
   * 빌드 때 필요한 아이콘만 뽑아 둔 고정 데이터라 그대로 믿고 넣는다(ADR 0029 · 0057).
   */
  private icon(name: IconName) {
    const { viewBox, body } = SOLAR_ICONS[name];
    return { viewBox, body: this.sanitizer.bypassSecurityTrustHtml(body) };
  }
}
