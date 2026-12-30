// 브라우저 스크립트용 공개 API. .astro 컴포넌트를 싣지 않아 클라이언트 번들에 서버 코드가 섞이지 않는다.
import { buttonCode } from "./entries/button/code";
import { checkboxCode } from "./entries/checkbox/code";
import { CHECKBOX_SANDBOX } from "./entries/checkbox/sandbox";
import { radioGroupCode } from "./entries/radio-group/code";
import { RADIO_GROUP_SANDBOX } from "./entries/radio-group/sandbox";
import { switchCode } from "./entries/switch/code";
import { SWITCH_SANDBOX } from "./entries/switch/sandbox";
import { BUTTON_SANDBOX } from "./entries/button/sandbox";
import { comboboxCode } from "./entries/combobox/code";
import { COMBOBOX_SANDBOX } from "./entries/combobox/sandbox";
import { drawerCode } from "./entries/drawer/code";
import { DRAWER_SANDBOX } from "./entries/drawer/sandbox";
import { bottomSheetCode } from "./entries/bottom-sheet/code";
import { BOTTOM_SHEET_SANDBOX } from "./entries/bottom-sheet/sandbox";
import { popoverCode } from "./entries/popover/code";
import { POPOVER_SANDBOX } from "./entries/popover/sandbox";
import { segmentedControlCode } from "./entries/segmented-control/code";
import { SEGMENTED_CONTROL_SANDBOX } from "./entries/segmented-control/sandbox";
import { selectCode } from "./entries/select/code";
import { SELECT_SANDBOX } from "./entries/select/sandbox";
import { modalDialogCode } from "./entries/modal-dialog/code";
import { MODAL_DIALOG_SANDBOX } from "./entries/modal-dialog/sandbox";
import { alertDialogCode } from "./entries/alert-dialog/code";
import { ALERT_DIALOG_SANDBOX } from "./entries/alert-dialog/sandbox";
import { dropdownMenuCode } from "./entries/dropdown-menu/code";
import { DROPDOWN_MENU_SANDBOX } from "./entries/dropdown-menu/sandbox";
import { tooltipCode } from "./entries/tooltip/code";
import { TOOLTIP_SANDBOX } from "./entries/tooltip/sandbox";
import { spinnerCode } from "./entries/spinner/code";
import { SPINNER_SANDBOX } from "./entries/spinner/sandbox";
import { progressBarCode } from "./entries/progress-bar/code";
import { PROGRESS_BAR_SANDBOX } from "./entries/progress-bar/sandbox";
import { pageProgressCode } from "./entries/page-progress/code";
import { PAGE_PROGRESS_SANDBOX } from "./entries/page-progress/sandbox";
import { calloutCode } from "./entries/callout/code";
import { cardCode } from "./entries/card/code";
import { CARD_SANDBOX } from "./entries/card/sandbox";
import { CALLOUT_SANDBOX } from "./entries/callout/sandbox";
import { skeletonCode } from "./entries/skeleton/code";
import { SKELETON_SANDBOX } from "./entries/skeleton/sandbox";
import { toastCode } from "./entries/toast/code";
import { TOAST_SANDBOX } from "./entries/toast/sandbox";
import { textFieldCode } from "./entries/text-field/code";
import { TEXT_FIELD_SANDBOX } from "./entries/text-field/sandbox";
import { badgeCode } from "./entries/badge/code";
import { BADGE_SANDBOX } from "./entries/badge/sandbox";
import { dividerCode } from "./entries/divider/code";
import { DIVIDER_SANDBOX } from "./entries/divider/sandbox";
import { avatarCode } from "./entries/avatar/code";
import { AVATAR_SANDBOX } from "./entries/avatar/sandbox";
import { textareaCode } from "./entries/textarea/code";
import { TEXTAREA_SANDBOX } from "./entries/textarea/sandbox";
import { fieldCode } from "./entries/field/code";
import { FIELD_SANDBOX } from "./entries/field/sandbox";
import { sidebarNavigationCode } from "./entries/sidebar-navigation/code";
import { SIDEBAR_NAVIGATION_SANDBOX } from "./entries/sidebar-navigation/sandbox";
import { breadcrumbCode } from "./entries/breadcrumb/code";
import { BREADCRUMB_SANDBOX } from "./entries/breadcrumb/sandbox";
import { paginationCode } from "./entries/pagination/code";
import { PAGINATION_SANDBOX } from "./entries/pagination/sandbox";
import { loadMoreCode } from "./entries/load-more/code";
import { LOAD_MORE_SANDBOX } from "./entries/load-more/sandbox";
import { tableCode } from "./entries/table/code";
import { TABLE_SANDBOX } from "./entries/table/sandbox";
import { tabsCode } from "./entries/tabs/code";
import { TABS_SANDBOX } from "./entries/tabs/sandbox";
import { datePickerCode } from "./entries/date-picker/code";
import { DATE_PICKER_SANDBOX } from "./entries/date-picker/sandbox";
import { timePickerCode } from "./entries/time-picker/code";
import { TIME_PICKER_SANDBOX } from "./entries/time-picker/sandbox";
import { emptyStateCode } from "./entries/empty-state/code";
import { EMPTY_STATE_SANDBOX } from "./entries/empty-state/sandbox";
import { chatThreadCode } from "./entries/chat-thread/code";
import { CHAT_THREAD_SANDBOX } from "./entries/chat-thread/sandbox";
import { chatMessageCode } from "./entries/chat-message/code";
import { CHAT_MESSAGE_SANDBOX } from "./entries/chat-message/sandbox";
import { chatComposerCode } from "./entries/chat-composer/code";
import { CHAT_COMPOSER_SANDBOX } from "./entries/chat-composer/sandbox";
import { workLogCode } from "./entries/work-log/code";
import { WORK_LOG_SANDBOX } from "./entries/work-log/sandbox";

export type { Impl } from "./model/types";
export { defaultValues, type Control, type SandboxSpec, type Values } from "./model/sandbox";
export type { ButtonValues } from "./entries/button/sandbox";
export { COMBOBOX_OPTIONS, type ComboboxValues } from "./entries/combobox/sandbox";
export type { DrawerValues } from "./entries/drawer/sandbox";
export {
  BOTTOM_SHEET_TEXT,
  bottomSheetOptions,
  type BottomSheetValues,
} from "./entries/bottom-sheet/sandbox";
export { POPOVER_BODY, type PopoverValues } from "./entries/popover/sandbox";
export { SEGMENT_SETS, type SegmentedControlValues } from "./entries/segmented-control/sandbox";
export { SELECT_OPTIONS, type SelectValues } from "./entries/select/sandbox";
export type { TextFieldValues } from "./entries/text-field/sandbox";
export type { CheckboxValues } from "./entries/checkbox/sandbox";
export type { SwitchValues } from "./entries/switch/sandbox";
export { RADIO_OPTIONS, type RadioGroupValues } from "./entries/radio-group/sandbox";
export { MODAL_DIALOG_TEXT, type ModalDialogValues } from "./entries/modal-dialog/sandbox";
export { ALERT_DIALOG_TEXT, type AlertDialogValues } from "./entries/alert-dialog/sandbox";
export { MENU_ITEMS, type DropdownMenuValues } from "./entries/dropdown-menu/sandbox";
export type { TooltipValues } from "./entries/tooltip/sandbox";
export type { SpinnerValues } from "./entries/spinner/sandbox";
export { progressValue, type ProgressBarValues } from "./entries/progress-bar/sandbox";
export { pageProgressActive, type PageProgressValues } from "./entries/page-progress/sandbox";
export { skeletonWidth, type SkeletonValues } from "./entries/skeleton/sandbox";
export { toastOptions, toastText, type ToastValues } from "./entries/toast/sandbox";
export { CALLOUT_TEXT, type CalloutValues } from "./entries/callout/sandbox";
export { CARD_MEDIA_STYLE, CARD_TEXT, type CardValues } from "./entries/card/sandbox";
export { badgeText, type BadgeValues } from "./entries/badge/sandbox";
export { DIVIDER_TEXT, type DividerValues } from "./entries/divider/sandbox";
export {
  AVATAR_BROKEN,
  AVATAR_GROUP_LABEL,
  AVATAR_PEOPLE,
  AVATAR_PHOTO,
  type AvatarValues,
} from "./entries/avatar/sandbox";
export { TEXTAREA_TEXT, type TextareaValues } from "./entries/textarea/sandbox";
export {
  FIELD_OPTIONS,
  fieldItems,
  type FieldItem,
  type FieldValues,
} from "./entries/field/sandbox";
export {
  SIDEBAR_NAVIGATION_TEXT,
  sidebarNavigationData,
  type SidebarNavigationIcon,
  type SidebarNavigationLink,
  type SidebarNavigationValues,
} from "./entries/sidebar-navigation/sandbox";
export { breadcrumbEntries, type BreadcrumbValues } from "./entries/breadcrumb/sandbox";
export type { PaginationValues } from "./entries/pagination/sandbox";
export type { LoadMoreValues } from "./entries/load-more/sandbox";
export { TABLE_TEXT, tableData, type TableValues } from "./entries/table/sandbox";
export { tabsData, type TabsIcon, type TabsValues } from "./entries/tabs/sandbox";
export {
  DATE_PICKER_TEXT,
  datePickerRange,
  type DatePickerValues,
} from "./entries/date-picker/sandbox";
export {
  TIME_PICKER_TEXT,
  timePickerRange,
  type TimePickerValues,
} from "./entries/time-picker/sandbox";
export {
  emptyStateArtPath,
  emptyStateScene2dUri,
  emptyStateScenePixelUri,
  emptyStateText,
  type EmptyStateIcon,
  type EmptyStateValues,
} from "./entries/empty-state/sandbox";
export { CHAT_THREAD_TEXT, type ChatThreadValues } from "./entries/chat-thread/sandbox";
export { CHAT_MESSAGE_TEXT, type ChatMessageValues } from "./entries/chat-message/sandbox";
export { CHAT_COMPOSER_TEXT, type ChatComposerValues } from "./entries/chat-composer/sandbox";
export { WORK_LOG_DATA, type WorkLogValues } from "./entries/work-log/sandbox";

/** 샌드박스가 컴포넌트 이름(slug)으로 찾는 조작판 정의와 코드 만들기. 새 컴포넌트는 여기에 더한다. */
export const SANDBOXES = {
  button: { spec: BUTTON_SANDBOX, code: buttonCode },
  "segmented-control": { spec: SEGMENTED_CONTROL_SANDBOX, code: segmentedControlCode },
  select: { spec: SELECT_SANDBOX, code: selectCode },
  combobox: { spec: COMBOBOX_SANDBOX, code: comboboxCode },
  popover: { spec: POPOVER_SANDBOX, code: popoverCode },
  drawer: { spec: DRAWER_SANDBOX, code: drawerCode },
  "bottom-sheet": { spec: BOTTOM_SHEET_SANDBOX, code: bottomSheetCode },
  "text-field": { spec: TEXT_FIELD_SANDBOX, code: textFieldCode },
  checkbox: { spec: CHECKBOX_SANDBOX, code: checkboxCode },
  switch: { spec: SWITCH_SANDBOX, code: switchCode },
  "radio-group": { spec: RADIO_GROUP_SANDBOX, code: radioGroupCode },
  "modal-dialog": { spec: MODAL_DIALOG_SANDBOX, code: modalDialogCode },
  "alert-dialog": { spec: ALERT_DIALOG_SANDBOX, code: alertDialogCode },
  "dropdown-menu": { spec: DROPDOWN_MENU_SANDBOX, code: dropdownMenuCode },
  tooltip: { spec: TOOLTIP_SANDBOX, code: tooltipCode },
  spinner: { spec: SPINNER_SANDBOX, code: spinnerCode },
  "progress-bar": { spec: PROGRESS_BAR_SANDBOX, code: progressBarCode },
  "page-progress": { spec: PAGE_PROGRESS_SANDBOX, code: pageProgressCode },
  skeleton: { spec: SKELETON_SANDBOX, code: skeletonCode },
  toast: { spec: TOAST_SANDBOX, code: toastCode },
  callout: { spec: CALLOUT_SANDBOX, code: calloutCode },
  card: { spec: CARD_SANDBOX, code: cardCode },
  badge: { spec: BADGE_SANDBOX, code: badgeCode },
  divider: { spec: DIVIDER_SANDBOX, code: dividerCode },
  avatar: { spec: AVATAR_SANDBOX, code: avatarCode },
  textarea: { spec: TEXTAREA_SANDBOX, code: textareaCode },
  field: { spec: FIELD_SANDBOX, code: fieldCode },
  "sidebar-navigation": { spec: SIDEBAR_NAVIGATION_SANDBOX, code: sidebarNavigationCode },
  breadcrumb: { spec: BREADCRUMB_SANDBOX, code: breadcrumbCode },
  pagination: { spec: PAGINATION_SANDBOX, code: paginationCode },
  "load-more": { spec: LOAD_MORE_SANDBOX, code: loadMoreCode },
  table: { spec: TABLE_SANDBOX, code: tableCode },
  tabs: { spec: TABS_SANDBOX, code: tabsCode },
  "date-picker": { spec: DATE_PICKER_SANDBOX, code: datePickerCode },
  "time-picker": { spec: TIME_PICKER_SANDBOX, code: timePickerCode },
  "empty-state": { spec: EMPTY_STATE_SANDBOX, code: emptyStateCode },
  "chat-thread": { spec: CHAT_THREAD_SANDBOX, code: chatThreadCode },
  "chat-message": { spec: CHAT_MESSAGE_SANDBOX, code: chatMessageCode },
  "chat-composer": { spec: CHAT_COMPOSER_SANDBOX, code: chatComposerCode },
  "work-log": { spec: WORK_LOG_SANDBOX, code: workLogCode },
} as const;
