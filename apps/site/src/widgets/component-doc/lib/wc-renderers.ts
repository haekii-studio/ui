// 웹 컴포넌트 예시가 값 하나를 <hkui-*> 태그로 그리는 방법. 컴포넌트 이름(slug)마다 하나씩 둔다.
// 한 문서에 여러 절과 구현이 함께 놓이므로 DOM id는 모두 호출자가 준 prefix를 붙인다.
import {
  ALERT_DIALOG_TEXT,
  AVATAR_BROKEN,
  AVATAR_GROUP_LABEL,
  AVATAR_PEOPLE,
  AVATAR_PHOTO,
  badgeText,
  breadcrumbEntries,
  SIDEBAR_NAVIGATION_TEXT,
  sidebarNavigationData,
  type SidebarNavigationLink,
  type SidebarNavigationValues,
  TABLE_TEXT,
  tableData,
  tabsData,
  type TabsValues,
  type BreadcrumbValues,
  type TableValues,
  DIVIDER_TEXT,
  FIELD_OPTIONS,
  fieldItems,
  TEXTAREA_TEXT,
  type AvatarValues,
  type FieldItem,
  type FieldValues,
  type TextareaValues,
  type BadgeValues,
  type DividerValues,
  BOTTOM_SHEET_TEXT,
  bottomSheetOptions,
  CALLOUT_TEXT,
  CARD_MEDIA_STYLE,
  CARD_TEXT,
  COMBOBOX_OPTIONS,
  DATE_PICKER_TEXT,
  datePickerRange,
  type DatePickerValues,
  emptyStateArtPath,
  emptyStateLineScene,
  emptyStateText,
  type EmptyStateValues,
  MENU_ITEMS,
  MODAL_DIALOG_TEXT,
  progressValue,
  skeletonWidth,
  toastOptions,
  toastText,
  POPOVER_BODY,
  RADIO_OPTIONS,
  SEGMENT_SETS,
  SELECT_OPTIONS,
  type AlertDialogValues,
  type BottomSheetValues,
  type ButtonValues,
  type CalloutValues,
  type CardValues,
  type DropdownMenuValues,
  type ModalDialogValues,
  type CheckboxValues,
  type RadioGroupValues,
  type SwitchValues,
  type ComboboxValues,
  type DrawerValues,
  type PopoverValues,
  type SegmentedControlValues,
  type SelectValues,
  type TextFieldValues,
  type TooltipValues,
  type SpinnerValues,
  type ProgressBarValues,
  pageProgressActive,
  type PageProgressValues,
  type SkeletonValues,
  type ToastValues,
  CHAT_THREAD_TEXT,
  CHAT_MESSAGE_TEXT,
  CHAT_COMPOSER_TEXT,
  WORK_LOG_DATA,
  type ChatThreadValues,
  type ChatMessageValues,
  type ChatComposerValues,
  type WorkLogValues,
  type Values,
} from "@/entities/catalog/client";
import { emptyStateArtUrl } from "@/shared/lib/empty-state-art";

type ToasterElement = HTMLElement & { show(options: ReturnType<typeof toastOptions>): string };

export interface WcContext {
  prefix: string;
  icon: (role: string) => string;
  link: string;
  toaster?: () => ToasterElement;
}

const element = (tag: string, attributes: Record<string, string | boolean | undefined>) => {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === true) node.setAttribute(name, "");
    else if (typeof value === "string") node.setAttribute(name, value);
  }
  return node;
};

const fragment = (...nodes: Node[]) => {
  const wrapper = document.createElement("div");
  wrapper.style.display = "contents";
  wrapper.append(...nodes);
  return wrapper;
};

/** 창 아래 푸터. 취소를 앞에 두어 열 때 처음 초점이 취소에 간다. */
const dialogFooter = (id: string, confirm: HTMLElement, label: string) => {
  const footer = document.createElement("footer");
  const cancel = element("hkui-button", {
    variant: "outlined",
    command: "close",
    commandfor: id,
  });
  cancel.append("취소");
  confirm.append(label);
  footer.append(cancel, confirm);
  return footer;
};

export const RENDERERS: Record<string, (values: Values, context: WcContext) => Node> = {
  button(values, { icon, link }) {
    const item = values as unknown as ButtonValues;
    const node = element("hkui-button", {
      color: item.color,
      variant: item.variant,
      size: item.size,
      material: item.material,
      loading: item.loading,
      "with-caret": item.withCaret,
      disabled: item.disabled,
      href: item.link ? link : undefined,
      label: item.iconOnly ? item.text : undefined,
      // 줄 폭은 속성이 아니라 CSS로 준다. 태그에 준 폭을 안쪽 버튼이 이어받는다.
      style: item.fullWidth ? "width: 100%" : undefined,
    });
    if (item.iconOnly) {
      node.innerHTML = icon("only");
      return node;
    }
    if (item.icon) {
      node.innerHTML = icon("leading");
      node.firstElementChild?.setAttribute("slot", "start");
    }
    node.append(item.text);
    return node;
  },

  "segmented-control"(values) {
    const item = values as unknown as SegmentedControlValues;
    const set = SEGMENT_SETS[item.set];
    const node = element("hkui-segmented-control", {
      label: set.label,
      size: item.size,
      fit: item.fit === "content" ? item.fit : undefined,
      // 줄 폭은 속성이 아니라 CSS로 준다. 태그에 준 폭을 안쪽 묶음이 이어받는다.
      style: item.fullWidth ? "width: 100%" : undefined,
      disabled: item.disabled,
    });
    for (const option of set.options) node.append(new Option(option.label, option.value));
    return node;
  },

  select(values) {
    const item = values as unknown as SelectValues;
    const node = element("hkui-select", {
      variant: item.variant,
      size: item.size,
      presentation: item.presentation !== "auto" ? item.presentation : undefined,
    });
    const select = element("select", {
      name: "status",
      "aria-label": "상태",
      disabled: item.disabled,
    });
    for (const option of SELECT_OPTIONS) select.append(new Option(option.label, option.value));
    node.append(select);
    return node;
  },

  combobox(values, { prefix }) {
    const item = values as unknown as ComboboxValues;
    const listId = `${prefix}-owner-options`;
    const node = element("hkui-combobox", {
      variant: item.variant,
      size: item.size,
      presentation: item.presentation !== "auto" ? item.presentation : undefined,
      disabled: item.disabled,
    });
    const input = element("input", {
      list: listId,
      name: "owner",
      "aria-label": "담당자",
      placeholder: "이름으로 찾기",
    });
    const datalist = element("datalist", { id: listId });
    for (const option of COMBOBOX_OPTIONS) {
      const optionNode = new Option(option.label, option.value);
      optionNode.disabled = Boolean(option.disabled);
      datalist.append(optionNode);
    }
    node.append(input, datalist);
    return node;
  },

  popover(values, { prefix }) {
    const item = values as unknown as PopoverValues;
    const id = `${prefix}-popover`;
    const trigger = element("hkui-button", { variant: "filled", popovertarget: id });
    trigger.append(item.trigger);
    const panel = element("hkui-popover", {
      id,
      label: item.trigger,
      placement: item.placement !== "bottom" ? item.placement : undefined,
      material: item.material || undefined,
    });
    panel.append(Object.assign(document.createElement("p"), { textContent: POPOVER_BODY }));
    return fragment(trigger, panel);
  },

  drawer(values, { prefix }) {
    const item = values as unknown as DrawerValues;
    const id = `${prefix}-drawer`;
    const trigger = element("hkui-button", {
      variant: "filled",
      command: "show-modal",
      commandfor: id,
    });
    trigger.append("필터");
    const panel = element("hkui-drawer", {
      id,
      placement: item.placement,
      material: item.material || undefined,
      label: "필터",
    });
    const close = element("hkui-button", { command: "close", commandfor: id });
    close.append("닫기");
    panel.append(Object.assign(document.createElement("h2"), { textContent: "필터" }), close);
    return fragment(trigger, panel);
  },

  "bottom-sheet"(values, { prefix }) {
    const item = values as unknown as BottomSheetValues;
    const T = BOTTOM_SHEET_TEXT;
    const id = `${prefix}-sheet`;
    const trigger = element("hkui-button", {
      variant: "filled",
      command: item.nonModal ? undefined : "show-modal",
      commandfor: item.nonModal ? undefined : id,
    });
    trigger.append(T.trigger);
    const panel = element("hkui-bottom-sheet", {
      id,
      backdrop: item.backdrop !== "dimmed" ? item.backdrop : undefined,
      material: item.material || undefined,
      "non-modal": item.nonModal,
      label: T.title,
    }) as HTMLElement & { show(): void };
    const close = { command: "close", commandfor: id };
    panel.append(
      Object.assign(document.createElement("h2"), { textContent: T.title }),
      Object.assign(document.createElement("p"), { textContent: T.body }),
    );
    for (const option of bottomSheetOptions(item)) {
      const button = element("hkui-button", { variant: "plain", style: "width: 100%", ...close });
      button.append(option);
      panel.append(button);
    }
    // 뒤 화면을 함께 쓰는 시트는 command로 열 수 없어 버튼이 show()를 부른다.
    if (item.nonModal) trigger.addEventListener("click", () => panel.show());
    return fragment(trigger, panel);
  },

  "modal-dialog"(values, { prefix }) {
    const item = values as unknown as ModalDialogValues;
    const T = MODAL_DIALOG_TEXT;
    const id = `${prefix}-modal`;
    const trigger = element("hkui-button", {
      variant: "filled",
      command: "show-modal",
      commandfor: id,
    });
    trigger.append(T.trigger);
    const panel = element("hkui-modal-dialog", {
      id,
      size: item.size,
      placement: item.placement !== "center" ? item.placement : undefined,
      material: item.material || undefined,
      label: T.title,
    });
    const field = document.createElement("hkui-text-field");
    const input = element("input", { name: "name", "aria-label": T.field }) as HTMLInputElement;
    input.value = T.value;
    field.append(input);
    panel.append(
      Object.assign(document.createElement("h2"), { textContent: T.title }),
      Object.assign(document.createElement("p"), { textContent: T.body }),
      field,
      dialogFooter(id, element("hkui-button", { command: "close", commandfor: id }), "저장"),
    );
    return fragment(trigger, panel);
  },

  "alert-dialog"(values, { prefix }) {
    const item = values as unknown as AlertDialogValues;
    const T = ALERT_DIALOG_TEXT;
    const id = `${prefix}-alert`;
    const trigger = element("hkui-button", {
      color: "danger",
      variant: "filled",
      command: "show-modal",
      commandfor: id,
    });
    trigger.append(T.trigger);
    const panel = element("hkui-alert-dialog", {
      id,
      material: item.material || undefined,
      label: T.label,
    });
    const confirm = element("hkui-button", {
      color: "danger",
      command: "close",
      commandfor: id,
    });
    panel.append(
      Object.assign(document.createElement("h2"), { textContent: T.title }),
      Object.assign(document.createElement("p"), { textContent: T.body }),
      dialogFooter(id, confirm, T.confirm),
    );
    return fragment(trigger, panel);
  },

  "dropdown-menu"(values) {
    const item = values as unknown as DropdownMenuValues;
    const node = element("hkui-dropdown-menu", {
      label: "작업",
      variant: item.variant,
      size: item.size,
      material: item.material || undefined,
      presentation: item.presentation !== "auto" ? item.presentation : undefined,
    });
    for (const entry of MENU_ITEMS) {
      if (entry === "separator") {
        node.append(document.createElement("hr"));
        continue;
      }
      const option = element("option", {
        value: entry.value,
        disabled: entry.disabled,
        "data-color": entry.color,
      });
      option.append(entry.label);
      node.append(option);
    }
    return node;
  },

  tooltip(values, { icon }) {
    const item = values as unknown as TooltipValues;
    const node = element("hkui-tooltip", { content: item.text });
    const button = element("hkui-button", {
      variant: "filled",
      label: item.text,
    });
    button.innerHTML = icon("only");
    node.append(button);
    return node;
  },

  spinner(values) {
    const item = values as unknown as SpinnerValues;
    return element("hkui-spinner", { size: item.size, label: item.label });
  },

  "progress-bar"(values) {
    const item = values as unknown as ProgressBarValues;
    const value = progressValue(item.progress);
    const node = element("hkui-progress-bar", {
      value: value === undefined ? undefined : String(value),
      label: "파일 올리는 중",
    });
    // 막대는 줄 폭을 채우므로, 미리보기 가운데에서도 보이게 폭을 준다.
    const box = document.createElement("div");
    box.style.width = "16rem";
    box.append(node);
    return box;
  },

  "page-progress"(values) {
    const item = values as unknown as PageProgressValues;
    const node = element("hkui-page-progress", {
      color: item.color,
      delay: "0",
      label: "페이지를 불러오는 중",
    });
    if (pageProgressActive(item.state)) node.setAttribute("active", "");
    // position: fixed 막대를 작은 뷰포트 틀 안에 가둬 상단 진행 모습을 바로 확인하게 한다.
    const frame = document.createElement("div");
    frame.style.cssText =
      "position:relative;transform:translateZ(0);width:16rem;height:4.5rem;overflow:hidden;border-radius:var(--hkui-sys-radius-m);border:1px solid var(--hkui-sys-color-surface-border);background:var(--hkui-sys-color-surface-default);padding:1rem 0.75rem;display:grid;gap:0.45rem;align-content:center";
    frame.innerHTML =
      '<span style="display:block;width:54%;height:0.45rem;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-normal)"></span><span style="display:block;width:82%;height:0.45rem;border-radius:999px;background:var(--hkui-sys-color-neutral-fill-quiet)"></span>';
    frame.prepend(node);
    return frame;
  },

  callout(values, { icon }) {
    const item = values as unknown as CalloutValues;
    const text = CALLOUT_TEXT[item.color];
    const node = element("hkui-callout", {
      color: item.color,
      variant: item.variant,
      size: item.size,
    });
    if (item.withoutIcon) node.setAttribute("hide-icon", "");
    else {
      node.innerHTML = icon("note");
      node.firstElementChild?.setAttribute("slot", "icon");
    }
    node.append(
      Object.assign(document.createElement("strong"), { textContent: text.title }),
      Object.assign(document.createElement("p"), { textContent: text.body }),
    );
    return node;
  },

  "empty-state"(values, { icon }) {
    const item = values as unknown as EmptyStateValues;
    const text = emptyStateText(item);
    const lineScene = emptyStateLineScene(item);
    const path = emptyStateArtPath(item);
    const node = element("hkui-empty-state", {
      size: item.size,
      color: lineScene && item.color !== "brand" ? item.color : undefined,
      scene: lineScene ?? undefined,
    });
    if (path) {
      const slot = element("div", { slot: "illustration", "data-art": item.art });
      slot.append(element("img", { src: emptyStateArtUrl(path), alt: "" }));
      node.append(slot);
    } else if (item.icon) {
      node.innerHTML = icon("inbox");
      node.firstElementChild?.setAttribute("slot", "illustration");
    }
    node.append(
      Object.assign(document.createElement("h3"), { textContent: text.title }),
      Object.assign(document.createElement("p"), { textContent: text.description }),
    );
    const buttons: HTMLElement[] = [];
    if (!item.withoutAction) {
      const primary = element("hkui-button", { color: "brand" });
      primary.append(text.action);
      buttons.push(primary);
    }
    if (item.secondary) {
      const secondary = element("hkui-button", { variant: "outlined" });
      secondary.append(text.secondary);
      buttons.push(secondary);
    }
    if (buttons.length > 0) {
      const actions = element("div", { slot: "actions" });
      actions.append(...buttons);
      node.append(actions);
    }
    return node;
  },

  card(values) {
    const item = values as unknown as CardValues;
    const T = CARD_TEXT;
    const node = element("hkui-card", {
      variant: item.variant,
      size: item.size,
      material: item.material,
    });
    if (item.media) node.append(element("div", { slot: "media", style: CARD_MEDIA_STYLE }));
    const header = element("h3", { slot: "header" });
    if (item.link) {
      const link = element("a", { class: "hkui-card-link", href: T.href });
      link.textContent = T.title;
      header.append(link);
    } else header.textContent = T.title;
    node.append(header, Object.assign(document.createElement("p"), { textContent: T.body }));
    if (item.footer) {
      const footer = element("div", { slot: "footer" });
      footer.textContent = T.footer;
      node.append(footer);
    }
    return node;
  },

  skeleton(values) {
    const item = values as unknown as SkeletonValues;
    return element("hkui-skeleton", { shape: item.shape, width: skeletonWidth(item.shape) });
  },

  badge(values, { icon }) {
    const item = values as unknown as BadgeValues;
    const node = element("hkui-badge", {
      color: item.color,
      variant: item.variant,
      size: item.size,
      shape: item.shape,
    });
    if (item.icon) {
      node.innerHTML = icon("note");
      node.firstElementChild?.setAttribute("slot", "start");
    }
    node.append(badgeText(item));
    return node;
  },

  divider(values) {
    const item = values as unknown as DividerValues;
    const vertical = item.orientation === "vertical";
    const node = element("hkui-divider", {
      orientation: item.orientation,
      variant: item.variant,
    });
    if (!vertical && item.label)
      node.append(
        Object.assign(document.createElement("span"), { textContent: DIVIDER_TEXT.label }),
      );
    if (!vertical) return node;
    // 세로선은 나누는 양옆 글과 함께 한 줄에 놓는다.
    const [before, after] = DIVIDER_TEXT.sides;
    const row = element("div", { style: DIVIDER_TEXT.rowStyle });
    row.append(
      Object.assign(document.createElement("span"), { textContent: before }),
      node,
      Object.assign(document.createElement("span"), { textContent: after }),
    );
    return row;
  },

  avatar(values) {
    const item = values as unknown as AvatarValues;
    const avatar = (name: string, photo: boolean) =>
      element("hkui-avatar", {
        name,
        src: photo ? (item.broken ? AVATAR_BROKEN : AVATAR_PHOTO) : undefined,
        color: item.color,
        size: item.size,
        shape: item.shape,
      });
    if (!item.group) return avatar(AVATAR_PEOPLE[0], item.photo);
    const group = element("hkui-avatar-group", { label: AVATAR_GROUP_LABEL });
    group.append(...AVATAR_PEOPLE.map((name) => avatar(name, false)));
    return group;
  },

  toast(values, { toaster }) {
    const item = values as unknown as ToastValues;
    const trigger = element("hkui-button", { variant: "filled" });
    trigger.append(toastText(item.color).trigger);
    if (toaster) {
      trigger.addEventListener("click", () => toaster().show(toastOptions(item)));
      return trigger;
    }
    const localToaster = element("hkui-toaster", {}) as ToasterElement;
    trigger.addEventListener("click", () => localToaster.show(toastOptions(item)));
    return fragment(trigger, localToaster);
  },

  "date-picker"(values) {
    const item = values as unknown as DatePickerValues;
    const range = datePickerRange(item);
    return element("hkui-date-picker", {
      label: DATE_PICKER_TEXT.label,
      name: DATE_PICKER_TEXT.name,
      placeholder: DATE_PICKER_TEXT.placeholder,
      value: item.value || undefined,
      min: range.min,
      max: range.max,
      variant: item.variant,
      size: item.size,
      material: item.material || undefined,
      inline: item.inline,
      invalid: item.invalid,
      disabled: item.disabled,
    });
  },

  "text-field"(values) {
    const item = values as unknown as TextFieldValues;
    const node = element("hkui-text-field", {
      variant: item.variant,
      size: item.size,
      invalid: item.invalid,
    });
    const input = element("input", {
      name: "title",
      "aria-label": "제목",
      placeholder: item.placeholder || undefined,
      readonly: item.readOnly,
      disabled: item.disabled,
    }) as HTMLInputElement;
    input.value = item.value;
    node.append(input);
    return node;
  },

  textarea(values) {
    const item = values as unknown as TextareaValues;
    const node = element("hkui-textarea", {
      variant: item.variant,
      size: item.size,
      resize: item.resize,
      invalid: item.invalid,
    });
    const textarea = element("textarea", {
      name: TEXTAREA_TEXT.name,
      "aria-label": TEXTAREA_TEXT.label,
      placeholder: item.placeholder || undefined,
      readonly: item.readOnly,
      disabled: item.disabled,
    }) as HTMLTextAreaElement;
    textarea.value = item.value;
    node.append(textarea);
    return node;
  },

  field(values) {
    const item = values as unknown as FieldValues;
    const control = (field: FieldItem) => {
      if (field.control === "select") {
        const select = element("select", { name: field.name });
        for (const option of FIELD_OPTIONS) select.append(new Option(option.label, option.value));
        const host = element("hkui-select", {});
        host.append(select);
        return host;
      }
      const textarea = field.control === "textarea";
      const host = element(textarea ? "hkui-textarea" : "hkui-text-field", {});
      host.append(
        element(textarea ? "textarea" : "input", {
          name: field.name,
          placeholder: field.placeholder,
        }),
      );
      return host;
    };
    const fields = fieldItems(item).map((field) => {
      const node = element("hkui-field", {
        label: field.label,
        description: field.description,
        error: field.error,
        required: field.required,
        disabled: field.disabled,
        orientation: field.orientation,
      });
      node.append(control(field));
      return node;
    });
    if (!item.group) return fields[0];
    const group = element("hkui-field-group", {});
    group.append(...fields);
    return group;
  },

  "sidebar-navigation"(values, { icon, prefix }) {
    const item = values as unknown as SidebarNavigationValues;
    const data = sidebarNavigationData(item);
    const list = (links: readonly SidebarNavigationLink[]) => {
      const ul = element("ul", { class: "hkui-sidebar-navigation-list" });
      for (const link of links) {
        const li = document.createElement("li");
        const anchor = element("a", {
          class: "hkui-sidebar-navigation-item",
          href: link.disabled ? undefined : link.href,
          role: link.disabled ? "link" : undefined,
          "aria-disabled": link.disabled ? "true" : undefined,
          "aria-current": link.current ? "page" : undefined,
        });
        if (link.icon) {
          anchor.innerHTML = icon(link.icon);
          anchor.firstElementChild?.setAttribute("class", "hkui-sidebar-navigation-icon");
        }
        const label = element("span", { class: "hkui-sidebar-navigation-label" });
        label.textContent = link.label;
        anchor.append(label);
        if (link.badge) {
          const badge = element("span", { class: "hkui-sidebar-navigation-badge" });
          badge.textContent = link.badge;
          anchor.append(badge);
        }
        if (link.end) {
          const end = element("span", { class: "hkui-sidebar-navigation-end" });
          end.textContent = link.end;
          anchor.append(end);
        }
        li.append(anchor);
        if (link.items) li.append(list(link.items));
        ul.append(li);
      }
      return ul;
    };
    const node = element("hkui-sidebar-navigation", {
      size: item.size,
      collapsed: item.collapsed,
    });
    if (data.header) {
      const header = element("div", { class: "hkui-sidebar-navigation-header" });
      header.textContent = data.header;
      node.append(header);
    }
    const body = element("div", { class: "hkui-sidebar-navigation-body" });
    for (const group of data.groups) {
      const items = list(group.items);
      if (!group.heading) {
        const wrapper = element("div", { class: "hkui-sidebar-navigation-group" });
        wrapper.append(items);
        body.append(wrapper);
      } else if (group.collapsible) {
        const details = element("details", { class: "hkui-sidebar-navigation-group", open: true });
        const summary = element("summary", { class: "hkui-sidebar-navigation-heading" });
        summary.textContent = group.heading;
        details.append(summary, items);
        body.append(details);
      } else {
        const id = `${prefix}-nav-${group.id}`;
        const section = element("section", {
          class: "hkui-sidebar-navigation-group",
          "aria-labelledby": id,
        });
        const heading = element("h2", { id, class: "hkui-sidebar-navigation-heading" });
        heading.textContent = group.heading;
        section.append(heading, items);
        body.append(section);
      }
    }
    node.append(body);
    if (data.footer) {
      const footer = element("div", { class: "hkui-sidebar-navigation-footer" });
      footer.append(list([data.footer]));
      node.append(footer);
    }
    // 미리보기에서는 사이드바를 담는 칸의 폭을 준다. 실제 화면에서는 쓰는 쪽 배치가 정한다.
    const frame = element("div", {
      style: `width: ${SIDEBAR_NAVIGATION_TEXT.width}; max-width: 100%`,
    });
    frame.append(node);
    return frame;
  },

  tabs(values, { icon }) {
    const item = values as unknown as TabsValues;
    const data = tabsData(item);
    const node = element("hkui-tabs", {
      value: data.value,
      label: data.label,
      variant: item.variant,
      size: item.size,
      orientation: item.orientation,
    });
    for (const tab of data.tabs) {
      const button = element("button", { slot: "tab", value: tab.value, disabled: tab.disabled });
      if (tab.icon) button.innerHTML = icon(tab.icon);
      button.append(tab.label);
      if (tab.badge) {
        const badge = element("hkui-badge", { size: "s", color: "brand" });
        badge.textContent = tab.badge;
        button.append(badge);
      }
      node.append(button);
    }
    for (const tab of data.tabs) {
      if (!tab.content) continue;
      const panel = element("div", { "data-panel": tab.value });
      panel.textContent = tab.content;
      node.append(panel);
    }
    return node;
  },

  breadcrumb(values) {
    const item = values as unknown as BreadcrumbValues;
    const node = element("hkui-breadcrumb", { size: item.size });
    for (const entry of breadcrumbEntries(item)) {
      const link = entry.href ? element("a", { href: entry.href }) : element("span", {});
      link.textContent = entry.label;
      node.append(link);
    }
    return node;
  },

  table(values) {
    const item = values as unknown as TableValues;
    const data = tableData(item);
    const node = element("hkui-table", {
      size: item.size,
      striped: item.striped,
      "sticky-header": item.stickyHeader,
      // 머리 줄 고정 예시는 상자 높이를 줄여 상자 안에서 스크롤하고, 키보드로도 스크롤하게 한다.
      style: item.stickyHeader ? `max-height: ${TABLE_TEXT.scrollHeight}` : undefined,
      tabindex: item.stickyHeader ? "0" : undefined,
      role: item.stickyHeader ? "region" : undefined,
      "aria-label": item.stickyHeader ? TABLE_TEXT.caption : undefined,
    });
    const cell = (tag: "th" | "td", text: string, end: boolean) => {
      const node = element(tag, { "data-align": end ? "end" : undefined });
      node.textContent = text;
      return node;
    };
    const table = document.createElement("table");
    if (data.caption) table.createCaption().textContent = data.caption;
    const headRow = table.createTHead().insertRow();
    for (const column of data.columns) {
      const th = cell("th", "", column.align === "end");
      th.setAttribute("scope", "col");
      if (data.sorted === column.key) th.setAttribute("aria-sort", "ascending");
      if (data.sortable.includes(column.key)) {
        const button = element("button", { type: "button", class: "hkui-table-sort" });
        button.textContent = column.label;
        th.append(button);
      } else th.textContent = column.label;
      headRow.append(th);
    }
    const tbody = table.createTBody();
    for (const row of data.rows) {
      const tr = tbody.insertRow();
      tr.toggleAttribute("data-selected", row.selected);
      row.cells.forEach((text, index) =>
        tr.append(cell("td", text, data.columns[index].align === "end")),
      );
    }
    if (data.footer) {
      const tr = table.createTFoot().insertRow();
      data.footer.forEach((text, index) => {
        const node = cell(index === 0 ? "th" : "td", text, data.columns[index].align === "end");
        if (index === 0) node.setAttribute("scope", "row");
        tr.append(node);
      });
    }
    node.append(table);
    return node;
  },

  checkbox(values) {
    const item = values as unknown as CheckboxValues;
    const host = element("hkui-checkbox", {
      size: item.size,
      indeterminate: item.indeterminate,
      invalid: item.invalid,
    });
    host.append(
      element("input", {
        type: "checkbox",
        name: "notify",
        checked: item.checked,
        disabled: item.disabled,
      }),
    );
    const label = document.createElement("label");
    label.append(host, item.text);
    return label;
  },

  switch(values) {
    const item = values as unknown as SwitchValues;
    const host = element("hkui-switch", { size: item.size });
    host.append(
      element("input", {
        type: "checkbox",
        name: "alerts",
        checked: item.checked,
        disabled: item.disabled,
      }),
    );
    const label = document.createElement("label");
    label.append(host, item.text);
    return label;
  },

  "radio-group"(values) {
    const item = values as unknown as RadioGroupValues;
    const node = element("hkui-radio-group", {
      label: "공개 범위",
      size: item.size,
      orientation: item.orientation,
      disabled: item.disabled,
    });
    for (const [index, option] of RADIO_OPTIONS.entries())
      node.append(new Option(option.label, option.value, false, index === 1));
    return node;
  },

  "chat-thread"(values) {
    const item = values as unknown as ChatThreadValues;
    const T = CHAT_THREAD_TEXT;
    const node = element("hkui-chat-thread", {
      size: item.size,
      empty: item.empty,
      label: T.label,
    });
    if (item.empty) {
      const empty = element("div", { slot: "empty" });
      empty.append(
        Object.assign(document.createElement("strong"), { textContent: T.emptyTitle }),
        Object.assign(document.createElement("p"), { textContent: T.emptyDesc }),
      );
      node.append(empty);
    } else {
      const user = element("hkui-chat-message", { sender: "user" });
      user.append(Object.assign(document.createElement("p"), { textContent: T.userMessage }));
      const assistant = element("hkui-chat-message", { sender: "assistant" });
      assistant.append(
        Object.assign(document.createElement("p"), { textContent: T.assistantMessage }),
      );
      node.append(user, assistant);
    }
    const composerWrap = element("div", { slot: "composer" });
    composerWrap.append(element("hkui-chat-composer", { placeholder: T.placeholder }));
    node.append(composerWrap);
    return node;
  },

  "chat-message"(values) {
    const item = values as unknown as ChatMessageValues;
    const text = CHAT_MESSAGE_TEXT[item.sender];
    const node = element("hkui-chat-message", {
      sender: item.sender,
      variant: item.variant,
      size: item.size,
      grouped: item.grouped,
    });
    node.append(Object.assign(document.createElement("p"), { textContent: text.body }));
    if (item.withFooter && text.footer) {
      const footer = element("div", { slot: "footer" });
      footer.append(Object.assign(document.createElement("span"), { textContent: text.footer }));
      node.append(footer);
    }
    return node;
  },

  "chat-composer"(values) {
    const item = values as unknown as ChatComposerValues;
    const T = CHAT_COMPOSER_TEXT;
    const node = element("hkui-chat-composer", {
      size: item.size,
      material: item.material || undefined,
      value: item.value || undefined,
      placeholder: T.placeholder,
      streaming: item.streaming,
      disabled: item.disabled,
    });
    if (item.withToolbar) {
      const start = element("hkui-button", { slot: "start", size: "xs", variant: "plain" });
      start.append(T.startLabel);
      const end = element("hkui-button", { slot: "end", size: "xs", variant: "plain" });
      end.append(T.endLabel);
      const footer = element("span", { slot: "footer" });
      footer.textContent = T.footer;
      node.append(start, end, footer);
    }
    return node;
  },

  "work-log"(values) {
    const item = values as unknown as WorkLogValues;
    const data = WORK_LOG_DATA[item.status];
    const node = element("hkui-work-log", {
      summary: data.summary,
      status: item.status,
      size: item.size,
      open: item.open,
    });
    for (const entry of data.items) {
      const li = element("li", { class: "hkui-work-log-item", "data-status": entry.status });
      const content = element("div", { class: "hkui-work-log-item-content" });
      const row = element("div", { class: "hkui-work-log-item-row" });
      const label = element("span", { class: "hkui-work-log-item-label" });
      label.textContent = entry.label;
      const meta = element("span", { class: "hkui-work-log-item-meta" });
      meta.textContent = entry.meta;
      row.append(label, meta);
      content.append(row);
      li.append(content);
      node.append(li);
    }
    return node;
  },
};
