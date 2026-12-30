import {
  AlertDialog,
  Avatar,
  AvatarGroup,
  Badge,
  BottomSheet,
  Breadcrumb,
  Button,
  Callout,
  Card,
  ChatComposer,
  ChatMessage,
  ChatThread,
  Checkbox,
  Combobox,
  DatePicker,
  TimePicker,
  Divider,
  Drawer,
  DropdownMenu,
  EmptyState,
  Field,
  FieldGroup,
  LoadMore,
  ModalDialog,
  PageProgress,
  Pagination,
  Popover,
  ProgressBar,
  RadioGroup,
  SegmentedControl,
  Select,
  SidebarNavigation,
  SidebarNavigationItem,
  type SidebarNavigationItemData,
  Skeleton,
  Spinner,
  Switch,
  Table,
  TableSortButton,
  Tabs,
  TextField,
  Textarea,
  Tooltip,
  WorkLog,
} from "@haekii-studio/ui-react";
import type { ReactNode } from "react";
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
  type LoadMoreValues,
  type PaginationValues,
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
  TIME_PICKER_TEXT,
  timePickerRange,
  type TimePickerValues,
  emptyStateArtPath,
  emptyStateScene2dUri,
  emptyStateScenePixelUri,
  emptyStateText,
  type EmptyStateValues,
  MENU_ITEMS,
  MODAL_DIALOG_TEXT,
  progressValue,
  skeletonWidth,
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
import { crewAssetUrl } from "@/shared/lib/crew-assets";
import { Svg, ToastTriggerButton, type ExampleIcons } from "./react-stage-parts";

export interface ReactContext {
  prefix: string;
  icons: ExampleIcons;
  link: string;
}

// React 예시가 값 하나를 React 어댑터로 그리는 방법. 컴포넌트 이름(slug)마다 하나씩 둔다.
export const RENDERERS: Record<string, (values: Values, context: ReactContext) => ReactNode> = {
  button(values, { icons, link }) {
    const item = values as unknown as ButtonValues;
    return (
      <Button
        color={item.color}
        variant={item.variant}
        size={item.size}
        material={item.material}
        depth={item.depth || undefined}
        loading={item.loading}
        withCaret={item.withCaret}
        disabled={item.disabled}
        href={item.link ? link : undefined}
        aria-label={item.iconOnly ? item.text : undefined}
        style={item.fullWidth ? { width: "100%" } : undefined}
        start={item.icon && !item.iconOnly ? <Svg icon={icons.leading} /> : undefined}
      >
        {item.iconOnly ? <Svg icon={icons.only} /> : item.text}
      </Button>
    );
  },

  "segmented-control"(values) {
    const item = values as unknown as SegmentedControlValues;
    const set = SEGMENT_SETS[item.set];
    return (
      <SegmentedControl
        key={item.set}
        label={set.label}
        options={[...set.options]}
        size={item.size}
        fit={item.fit === "content" ? item.fit : undefined}
        depth={item.depth || undefined}
        style={item.fullWidth ? { width: "100%" } : undefined}
        disabled={item.disabled}
      />
    );
  },

  select(values) {
    const item = values as unknown as SelectValues;
    return (
      <Select
        variant={item.variant}
        size={item.size}
        material={item.material || undefined}
        depth={item.depth || undefined}
        presentation={item.presentation !== "auto" ? item.presentation : undefined}
        invalid={item.invalid}
        warning={item.warning}
        valid={item.valid}
        disabled={item.disabled}
        name="status"
        aria-label="상태"
      >
        {SELECT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    );
  },

  combobox(values) {
    const item = values as unknown as ComboboxValues;
    return (
      <Combobox
        label="담당자"
        placeholder="이름으로 찾기"
        name="owner"
        options={[...COMBOBOX_OPTIONS]}
        variant={item.variant}
        size={item.size}
        material={item.material || undefined}
        depth={item.depth || undefined}
        presentation={item.presentation !== "auto" ? item.presentation : undefined}
        invalid={item.invalid}
        warning={item.warning}
        valid={item.valid}
        required={item.required}
        disabled={item.disabled}
      />
    );
  },

  popover(values, { prefix }) {
    const item = values as unknown as PopoverValues;
    const id = `${prefix}-popover`;
    return (
      <>
        <Button variant="filled" popoverTarget={id}>
          {item.trigger}
        </Button>
        <Popover
          id={id}
          label={item.trigger}
          placement={item.placement !== "bottom" ? item.placement : undefined}
          material={item.material || undefined}
          depth={item.depth || undefined}
        >
          <p>{POPOVER_BODY}</p>
        </Popover>
      </>
    );
  },

  drawer(values, { prefix }) {
    const item = values as unknown as DrawerValues;
    const id = `${prefix}-drawer`;
    return (
      <>
        <Button variant="filled" {...{ command: "show-modal", commandfor: id }}>
          필터
        </Button>
        <Drawer
          id={id}
          placement={item.placement}
          material={item.material || undefined}
          depth={item.depth || undefined}
          label="필터"
        >
          <h2>필터</h2>
          <Button {...{ command: "close", commandfor: id }}>닫기</Button>
        </Drawer>
      </>
    );
  },

  "bottom-sheet"(values, { prefix }) {
    const item = values as unknown as BottomSheetValues;
    const T = BOTTOM_SHEET_TEXT;
    const id = `${prefix}-sheet`;
    const close = { command: "close", commandfor: id };
    // 뒤 화면을 함께 쓰는 시트는 command로 열 수 없어 버튼이 show()를 부른다.
    const open = item.nonModal
      ? {
          onClick: () => (document.getElementById(id) as HTMLDialogElement | null)?.show(),
        }
      : { command: "show-modal", commandfor: id };
    return (
      <>
        <Button variant="filled" {...open}>
          {T.trigger}
        </Button>
        <BottomSheet
          id={id}
          backdrop={item.backdrop !== "dimmed" ? item.backdrop : undefined}
          material={item.material || undefined}
          depth={item.depth || undefined}
          nonModal={item.nonModal}
          label={T.title}
        >
          <h2>{T.title}</h2>
          <p>{T.body}</p>
          {bottomSheetOptions(item).map((option) => (
            <Button key={option} variant="plain" style={{ width: "100%" }} {...close}>
              {option}
            </Button>
          ))}
        </BottomSheet>
      </>
    );
  },

  "modal-dialog"(values, { prefix }) {
    const item = values as unknown as ModalDialogValues;
    const T = MODAL_DIALOG_TEXT;
    const id = `${prefix}-modal`;
    const close = { command: "close", commandfor: id };
    return (
      <>
        <Button variant="filled" {...{ command: "show-modal", commandfor: id }}>
          {T.trigger}
        </Button>
        <ModalDialog
          id={id}
          size={item.size}
          placement={item.placement !== "center" ? item.placement : undefined}
          material={item.material || undefined}
          depth={item.depth || undefined}
          label={T.title}
        >
          <h2>{T.title}</h2>
          <p>{T.body}</p>
          <TextField name="name" aria-label={T.field} defaultValue={T.value} />
          <footer>
            <Button variant="outlined" {...close}>
              취소
            </Button>
            <Button {...close}>저장</Button>
          </footer>
        </ModalDialog>
      </>
    );
  },

  "alert-dialog"(values, { prefix }) {
    const item = values as unknown as AlertDialogValues;
    const T = ALERT_DIALOG_TEXT;
    const id = `${prefix}-alert`;
    const bodyId = `${prefix}-alert-body`;
    const close = { command: "close", commandfor: id };
    return (
      <>
        <Button color="danger" variant="filled" {...{ command: "show-modal", commandfor: id }}>
          {T.trigger}
        </Button>
        <AlertDialog
          id={id}
          material={item.material || undefined}
          depth={item.depth || undefined}
          label={T.label}
          describedBy={bodyId}
        >
          <h2>{T.title}</h2>
          <p id={bodyId}>{T.body}</p>
          <footer>
            <Button variant="outlined" {...close}>
              취소
            </Button>
            <Button color="danger" {...close}>
              {T.confirm}
            </Button>
          </footer>
        </AlertDialog>
      </>
    );
  },

  "dropdown-menu"(values) {
    const item = values as unknown as DropdownMenuValues;
    return (
      <DropdownMenu
        label="작업"
        items={[...MENU_ITEMS]}
        variant={item.variant}
        size={item.size}
        material={item.material || undefined}
        depth={item.depth || undefined}
        presentation={item.presentation !== "auto" ? item.presentation : undefined}
      />
    );
  },

  tooltip(values, { icons }) {
    const item = values as unknown as TooltipValues;
    return (
      <Tooltip content={item.text} depth={item.depth || undefined}>
        <Button variant="filled" aria-label={item.text}>
          <Svg icon={icons.only} />
        </Button>
      </Tooltip>
    );
  },

  spinner(values) {
    const item = values as unknown as SpinnerValues;
    return <Spinner size={item.size} label={item.label} />;
  },

  "progress-bar"(values) {
    const item = values as unknown as ProgressBarValues;
    return (
      // 막대는 줄 폭을 채우므로, 미리보기 가운데에서도 보이게 폭을 준다.
      <div style={{ width: "16rem" }}>
        <ProgressBar value={progressValue(item.progress)} label="파일 올리는 중" />
      </div>
    );
  },

  "page-progress"(values) {
    const item = values as unknown as PageProgressValues;
    return (
      <div
        style={{
          position: "relative",
          transform: "translateZ(0)",
          width: "16rem",
          height: "4.5rem",
          overflow: "hidden",
          borderRadius: "var(--hkui-sys-radius-m)",
          border: "1px solid var(--hkui-sys-color-surface-border)",
          background: "var(--hkui-sys-color-surface-default)",
          padding: "1rem 0.75rem",
          display: "grid",
          gap: "0.45rem",
          alignContent: "center",
        }}
      >
        <PageProgress
          active={pageProgressActive(item.state)}
          color={item.color}
          delay={0}
          label="페이지를 불러오는 중"
        />
        <span
          style={{
            display: "block",
            width: "54%",
            height: "0.45rem",
            borderRadius: "999px",
            background: "var(--hkui-sys-color-neutral-fill-normal)",
          }}
        />
        <span
          style={{
            display: "block",
            width: "82%",
            height: "0.45rem",
            borderRadius: "999px",
            background: "var(--hkui-sys-color-neutral-fill-quiet)",
          }}
        />
      </div>
    );
  },

  callout(values, { icons }) {
    const item = values as unknown as CalloutValues;
    const text = CALLOUT_TEXT[item.color];
    return (
      <Callout
        color={item.color}
        variant={item.variant}
        size={item.size}
        icon={item.withoutIcon ? undefined : <Svg icon={icons.note} />}
        hideIcon={item.withoutIcon}
      >
        <strong>{text.title}</strong>
        <p>{text.body}</p>
      </Callout>
    );
  },

  "empty-state"(values, { icons }) {
    const item = values as unknown as EmptyStateValues;
    const text = emptyStateText(item);
    const path = emptyStateArtPath(item);
    const svg2dUri = emptyStateScene2dUri(item);
    const svgPixelUri = emptyStateScenePixelUri(item);
    const primary = item.withoutAction ? null : <Button color="brand">{text.action}</Button>;
    const secondary = item.secondary ? <Button variant="outlined">{text.secondary}</Button> : null;
    return (
      <EmptyState
        size={item.size}
        art={path ? "3d" : svg2dUri ? "2d" : svgPixelUri ? "pixel" : undefined}
        illustration={
          path ? (
            <img src={crewAssetUrl(path)} alt="" />
          ) : svg2dUri ? (
            <img src={svg2dUri} alt="" />
          ) : svgPixelUri ? (
            <img src={svgPixelUri} alt="" />
          ) : item.icon ? (
            <Svg icon={icons.inbox} />
          ) : undefined
        }
        title={text.title}
        description={text.description}
        actions={
          primary || secondary ? (
            <>
              {primary}
              {secondary}
            </>
          ) : undefined
        }
      />
    );
  },

  card(values, { link }) {
    const item = values as unknown as CardValues;
    const T = CARD_TEXT;
    // 미디어 자리 모양은 세 미리보기가 같은 CSS 글을 쓰므로, React style 객체로 옮긴다.
    const media = Object.fromEntries(
      CARD_MEDIA_STYLE.split(";").map((rule) => {
        const [name, value] = rule.split(":").map((part) => part.trim());
        return [name, value];
      }),
    );
    return (
      <Card
        variant={item.variant}
        size={item.size}
        material={item.material}
        depth={item.depth || undefined}
        media={item.media ? <div style={media} /> : undefined}
        header={
          item.link ? (
            <a className="hkui-card-link" href={link}>
              {T.title}
            </a>
          ) : (
            T.title
          )
        }
        footer={item.footer ? T.footer : undefined}
      >
        <p>{T.body}</p>
      </Card>
    );
  },

  skeleton(values) {
    const item = values as unknown as SkeletonValues;
    return <Skeleton shape={item.shape} width={skeletonWidth(item.shape)} />;
  },

  badge(values, { icons }) {
    const item = values as unknown as BadgeValues;
    return (
      <Badge
        color={item.color}
        variant={item.variant}
        size={item.size}
        shape={item.shape}
        start={item.icon ? <Svg icon={icons.note} /> : undefined}
      >
        {badgeText(item)}
      </Badge>
    );
  },

  divider(values) {
    const item = values as unknown as DividerValues;
    if (item.orientation !== "vertical")
      return (
        <Divider orientation={item.orientation} variant={item.variant}>
          {item.label ? <span>{DIVIDER_TEXT.label}</span> : undefined}
        </Divider>
      );
    // 세로선은 나누는 양옆 글과 함께 한 줄에 놓는다.
    const [before, after] = DIVIDER_TEXT.sides;
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <span>{before}</span>
        <Divider orientation="vertical" variant={item.variant} />
        <span>{after}</span>
      </div>
    );
  },

  avatar(values) {
    const item = values as unknown as AvatarValues;
    const avatar = (name: string, photo: boolean) => (
      <Avatar
        key={name}
        name={name}
        src={photo ? (item.broken ? AVATAR_BROKEN : AVATAR_PHOTO) : undefined}
        color={item.color}
        size={item.size}
        shape={item.shape}
      />
    );
    if (!item.group) return avatar(AVATAR_PEOPLE[0], item.photo);
    return (
      <AvatarGroup label={AVATAR_GROUP_LABEL}>
        {AVATAR_PEOPLE.map((name) => avatar(name, false))}
      </AvatarGroup>
    );
  },

  toast(values) {
    return <ToastTriggerButton item={values as unknown as ToastValues} />;
  },

  "date-picker"(values) {
    const item = values as unknown as DatePickerValues;
    return (
      <DatePicker
        key={item.value}
        label={DATE_PICKER_TEXT.label}
        name={DATE_PICKER_TEXT.name}
        placeholder={DATE_PICKER_TEXT.placeholder}
        defaultValue={item.value || null}
        {...datePickerRange(item)}
        variant={item.variant}
        size={item.size}
        material={item.material || undefined}
        depth={item.depth || undefined}
        presentation={item.presentation !== "auto" ? item.presentation : undefined}
        inline={item.inline}
        invalid={item.invalid}
        warning={item.warning}
        valid={item.valid}
        required={item.required}
        disabled={item.disabled}
      />
    );
  },

  "time-picker"(values) {
    const item = values as unknown as TimePickerValues;
    return (
      <TimePicker
        key={`${item.value}-${item.hourCycle}-${item.step}`}
        label={TIME_PICKER_TEXT.label}
        name={TIME_PICKER_TEXT.name}
        placeholder={TIME_PICKER_TEXT.placeholder}
        defaultValue={item.value || null}
        hourCycle={item.hourCycle}
        step={Number(item.step)}
        {...timePickerRange(item)}
        variant={item.variant}
        size={item.size}
        material={item.material || undefined}
        depth={item.depth || undefined}
        presentation={item.presentation !== "auto" ? item.presentation : undefined}
        inline={item.inline}
        invalid={item.invalid}
        warning={item.warning}
        valid={item.valid}
        required={item.required}
        disabled={item.disabled}
      />
    );
  },

  "text-field"(values) {
    const item = values as unknown as TextFieldValues;
    return (
      <TextField
        key={item.value}
        name="title"
        aria-label="제목"
        placeholder={item.placeholder || undefined}
        defaultValue={item.value}
        variant={item.variant}
        size={item.size}
        depth={item.depth || undefined}
        invalid={item.invalid}
        warning={item.warning}
        valid={item.valid}
        readOnly={item.readOnly}
        disabled={item.disabled}
      />
    );
  },

  textarea(values) {
    const item = values as unknown as TextareaValues;
    return (
      <Textarea
        key={item.value}
        name={TEXTAREA_TEXT.name}
        aria-label={TEXTAREA_TEXT.label}
        placeholder={item.placeholder || undefined}
        defaultValue={item.value}
        variant={item.variant}
        size={item.size}
        depth={item.depth || undefined}
        resize={item.resize}
        invalid={item.invalid}
        warning={item.warning}
        valid={item.valid}
        readOnly={item.readOnly}
        disabled={item.disabled}
      />
    );
  },

  field(values) {
    const item = values as unknown as FieldValues;
    const control = (field: FieldItem) => {
      if (field.control === "select")
        return (
          <Select name={field.name}>
            {FIELD_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        );
      if (field.control === "textarea")
        return <Textarea name={field.name} placeholder={field.placeholder} />;
      return <TextField name={field.name} placeholder={field.placeholder} />;
    };
    const fields = fieldItems(item).map((field) => (
      <Field
        key={field.control}
        label={field.label}
        description={field.description}
        error={field.error}
        warningMessage={field.warningMessage}
        successMessage={field.successMessage}
        counter={field.counter}
        required={field.required}
        disabled={field.disabled}
        orientation={field.orientation}
        size={field.size}
      >
        {control(field)}
      </Field>
    ));
    if (!item.group) return fields[0];
    return <FieldGroup>{fields}</FieldGroup>;
  },

  "sidebar-navigation"(values, { icons }) {
    const item = values as unknown as SidebarNavigationValues;
    const data = sidebarNavigationData(item);
    const toItem = (link: SidebarNavigationLink): SidebarNavigationItemData => ({
      label: link.label,
      href: link.href,
      icon: link.icon ? <Svg icon={icons[link.icon]} /> : undefined,
      badge: link.badge,
      end: link.end,
      current: link.current,
      disabled: link.disabled,
      items: link.items?.map(toItem),
    });
    const footer = data.footer;
    // 미리보기에서는 사이드바를 담는 칸의 폭을 준다. 실제 화면에서는 쓰는 쪽 배치가 정한다.
    return (
      <div style={{ width: SIDEBAR_NAVIGATION_TEXT.width, maxWidth: "100%" }}>
        <SidebarNavigation
          size={item.size}
          depth={item.depth || undefined}
          collapsed={item.collapsed}
          header={data.header ?? undefined}
          footer={
            footer ? (
              <ul className="hkui-sidebar-navigation-list">
                <SidebarNavigationItem
                  href={footer.href}
                  icon={footer.icon ? <Svg icon={icons[footer.icon]} /> : undefined}
                >
                  {footer.label}
                </SidebarNavigationItem>
              </ul>
            ) : undefined
          }
          groups={data.groups.map((group) => ({
            label: group.heading ?? undefined,
            collapsible: group.collapsible,
            items: group.items.map(toItem),
          }))}
        />
      </div>
    );
  },

  tabs(values, { icons }) {
    const item = values as unknown as TabsValues;
    const data = tabsData(item);
    return (
      <Tabs
        label={data.label}
        defaultValue={data.value}
        variant={item.variant}
        size={item.size}
        depth={item.depth || undefined}
        orientation={item.orientation}
        items={data.tabs.map((tab) => ({
          value: tab.value,
          label: tab.label,
          icon: tab.icon ? <Svg icon={icons[tab.icon]} /> : undefined,
          badge: tab.badge ? (
            <Badge size="s" color="brand">
              {tab.badge}
            </Badge>
          ) : undefined,
          disabled: tab.disabled,
          content: tab.content,
        }))}
      />
    );
  },

  breadcrumb(values) {
    const item = values as unknown as BreadcrumbValues;
    return (
      <Breadcrumb
        size={item.size}
        items={breadcrumbEntries(item).map((entry) => ({ label: entry.label, href: entry.href }))}
      />
    );
  },

  pagination(values) {
    const item = values as unknown as PaginationValues;
    return (
      <Pagination
        key={`${item.mode}-${item.showPageSize}`}
        mode={item.mode}
        size={item.size}
        border={item.border}
        disabled={item.disabled}
        totalItems={120}
        defaultPage={1}
        defaultPageSize={25}
        loadedCount={25}
        hasPrevious={false}
        hasNext={true}
        pageSizeOptions={item.mode === "page" && item.showPageSize ? [10, 25, 50, 100] : undefined}
      />
    );
  },

  "load-more"(values) {
    const item = values as unknown as LoadMoreValues;
    return (
      <LoadMore
        size={item.size}
        align={item.align}
        loading={item.loading}
        hasMore={!item.exhausted}
        loadedCount={item.showProgress ? (item.exhausted ? 48 : 20) : undefined}
        totalCount={item.showProgress ? 48 : undefined}
        batchSize={20}
      />
    );
  },

  table(values) {
    const item = values as unknown as TableValues;
    const data = tableData(item);
    const align = (index: number) => (data.columns[index].align === "end" ? "end" : undefined);
    return (
      <Table
        size={item.size}
        layout={item.layout}
        resizable={item.resizable}
        striped={item.striped}
        stickyHeader={item.stickyHeader}
        scrollProps={
          item.stickyHeader
            ? {
                style: { maxHeight: TABLE_TEXT.scrollHeight },
                tabIndex: 0,
                role: "region",
                "aria-label": TABLE_TEXT.caption,
              }
            : undefined
        }
      >
        {data.caption && <caption>{data.caption}</caption>}
        <thead>
          <tr>
            {data.columns.map((column, index) => (
              <th
                key={column.key}
                scope="col"
                aria-sort={data.sorted === column.key ? "ascending" : undefined}
                data-align={align(index)}
              >
                {data.sortable.includes(column.key) ? (
                  <TableSortButton>{column.label}</TableSortButton>
                ) : (
                  column.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row) => (
            <tr key={row.cells[0]} data-selected={row.selected ? "" : undefined}>
              {row.cells.map((text, index) => (
                <td key={data.columns[index].key} data-align={align(index)}>
                  {text}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {data.footer && (
          <tfoot>
            <tr>
              {data.footer.map((text, index) =>
                index === 0 ? (
                  <th key={data.columns[index].key} scope="row">
                    {text}
                  </th>
                ) : (
                  <td key={data.columns[index].key} data-align={align(index)}>
                    {text}
                  </td>
                ),
              )}
            </tr>
          </tfoot>
        )}
      </Table>
    );
  },

  checkbox(values) {
    const item = values as unknown as CheckboxValues;
    return (
      <label key={`${item.checked}`}>
        <Checkbox
          name="notify"
          size={item.size}
          depth={item.depth || undefined}
          indeterminate={item.indeterminate}
          invalid={item.invalid}
          warning={item.warning}
          valid={item.valid}
          defaultChecked={item.checked}
          disabled={item.disabled}
        />
        {item.text}
      </label>
    );
  },

  switch(values) {
    const item = values as unknown as SwitchValues;
    return (
      <label key={`${item.checked}`}>
        <Switch
          name="alerts"
          size={item.size}
          depth={item.depth || undefined}
          invalid={item.invalid}
          warning={item.warning}
          valid={item.valid}
          defaultChecked={item.checked}
          disabled={item.disabled}
        />
        {item.text}
      </label>
    );
  },

  "radio-group"(values) {
    const item = values as unknown as RadioGroupValues;
    return (
      <RadioGroup
        label="공개 범위"
        options={[...RADIO_OPTIONS]}
        defaultValue="team"
        size={item.size}
        depth={item.depth || undefined}
        orientation={item.orientation}
        invalid={item.invalid}
        warning={item.warning}
        valid={item.valid}
        required={item.required}
        disabled={item.disabled}
      />
    );
  },

  "chat-thread"(values) {
    const item = values as unknown as ChatThreadValues;
    const T = CHAT_THREAD_TEXT;
    return (
      <ChatThread
        size={item.size}
        empty={item.empty}
        label={T.label}
        emptyContent={
          <>
            <strong>{T.emptyTitle}</strong>
            <p>{T.emptyDesc}</p>
          </>
        }
        composer={<ChatComposer placeholder={T.placeholder} />}
      >
        <ChatMessage sender="user">
          <p>{T.userMessage}</p>
        </ChatMessage>
        <ChatMessage sender="assistant">
          <p>{T.assistantMessage}</p>
        </ChatMessage>
      </ChatThread>
    );
  },

  "chat-message"(values) {
    const item = values as unknown as ChatMessageValues;
    const text = CHAT_MESSAGE_TEXT[item.sender];
    return (
      <ChatMessage
        sender={item.sender}
        variant={item.variant}
        size={item.size}
        depth={item.depth || undefined}
        grouped={item.grouped}
        footer={item.withFooter && text.footer ? <span>{text.footer}</span> : undefined}
      >
        <p>{text.body}</p>
      </ChatMessage>
    );
  },

  "chat-composer"(values) {
    const item = values as unknown as ChatComposerValues;
    const T = CHAT_COMPOSER_TEXT;
    return (
      <ChatComposer
        key={`${item.value}-${item.streaming}`}
        size={item.size}
        material={item.material || undefined}
        depth={item.depth || undefined}
        defaultValue={item.value}
        placeholder={T.placeholder}
        streaming={item.streaming}
        invalid={item.invalid}
        warning={item.warning}
        valid={item.valid}
        required={item.required}
        disabled={item.disabled}
        start={
          item.withToolbar ? (
            <Button size="xs" variant="plain">
              {T.startLabel}
            </Button>
          ) : undefined
        }
        end={
          item.withToolbar ? (
            <Button size="xs" variant="plain">
              {T.endLabel}
            </Button>
          ) : undefined
        }
        footer={item.withToolbar ? <span>{T.footer}</span> : undefined}
      />
    );
  },

  "work-log"(values) {
    const item = values as unknown as WorkLogValues;
    const data = WORK_LOG_DATA[item.status];
    return (
      <WorkLog
        key={`${item.status}-${item.open}`}
        summary={data.summary}
        status={item.status}
        size={item.size}
        defaultOpen={item.open}
        items={data.items}
      />
    );
  },
};
