// 사이트 속성 표가 읽는 dist/api.json을 만든다. 손으로 적지 않고 컴포넌트 소스의 Props 인터페이스에서 읽는다.
//   - 이름·설명·기본값: 인터페이스에 직접 적은 속성과 그 JSDoc(@default)
//   - 값: 타입 검사기가 푼 타입(디자인 시스템 계약의 유니온이면 값 목록이 된다)
// 상속한 기본 HTML 속성(onClick·aria-* 등)은 표에 넣지 않는다.
import { mkdirSync, writeFileSync } from "node:fs";
import ts from "typescript";

const COMPONENTS = [
  { name: "Button", file: "src/button/button.tsx", props: "ButtonProps" },
  {
    name: "SegmentedControl",
    file: "src/segmented-control/segmented-control.tsx",
    props: "SegmentedControlProps",
  },
  { name: "Select", file: "src/select/select.tsx", props: "SelectProps" },
  { name: "Combobox", file: "src/combobox/combobox.tsx", props: "ComboboxProps" },
  { name: "Popover", file: "src/popover/popover.tsx", props: "PopoverProps" },
  { name: "Drawer", file: "src/drawer/drawer.tsx", props: "DrawerProps" },
  { name: "BottomSheet", file: "src/bottom-sheet/bottom-sheet.tsx", props: "BottomSheetProps" },
  { name: "TextField", file: "src/text-field/text-field.tsx", props: "TextFieldProps" },
  { name: "Checkbox", file: "src/checkbox/checkbox.tsx", props: "CheckboxProps" },
  { name: "Switch", file: "src/switch/switch.tsx", props: "SwitchProps" },
  { name: "RadioGroup", file: "src/radio-group/radio-group.tsx", props: "RadioGroupProps" },
  { name: "ModalDialog", file: "src/modal-dialog/modal-dialog.tsx", props: "ModalDialogProps" },
  { name: "AlertDialog", file: "src/alert-dialog/alert-dialog.tsx", props: "AlertDialogProps" },
  { name: "DropdownMenu", file: "src/dropdown-menu/dropdown-menu.tsx", props: "DropdownMenuProps" },
  { name: "Tooltip", file: "src/tooltip/tooltip.tsx", props: "TooltipProps" },
  { name: "Spinner", file: "src/spinner/spinner.tsx", props: "SpinnerProps" },
  { name: "ProgressBar", file: "src/progress-bar/progress-bar.tsx", props: "ProgressBarProps" },
  { name: "PageProgress", file: "src/page-progress/page-progress.tsx", props: "PageProgressProps" },
  { name: "Skeleton", file: "src/skeleton/skeleton.tsx", props: "SkeletonProps" },
  { name: "Callout", file: "src/callout/callout.tsx", props: "CalloutProps" },
  { name: "Card", file: "src/card/card.tsx", props: "CardProps" },
  { name: "Badge", file: "src/badge/badge.tsx", props: "BadgeProps" },
  { name: "Divider", file: "src/divider/divider.tsx", props: "DividerProps" },
  { name: "Avatar", file: "src/avatar/avatar.tsx", props: "AvatarProps" },
  { name: "AvatarGroup", file: "src/avatar/avatar.tsx", props: "AvatarGroupProps" },
  { name: "Textarea", file: "src/textarea/textarea.tsx", props: "TextareaProps" },
  { name: "Field", file: "src/field/field.tsx", props: "FieldProps" },
  { name: "FieldGroup", file: "src/field/field.tsx", props: "FieldGroupProps" },
  {
    name: "SidebarNavigation",
    file: "src/sidebar-navigation/sidebar-navigation.tsx",
    props: "SidebarNavigationProps",
  },
  {
    name: "SidebarNavigationGroup",
    file: "src/sidebar-navigation/sidebar-navigation.tsx",
    props: "SidebarNavigationGroupProps",
  },
  {
    name: "SidebarNavigationItem",
    file: "src/sidebar-navigation/sidebar-navigation.tsx",
    props: "SidebarNavigationItemProps",
  },
  { name: "Breadcrumb", file: "src/breadcrumb/breadcrumb.tsx", props: "BreadcrumbProps" },
  { name: "Pagination", file: "src/pagination/pagination.tsx", props: "PaginationProps" },
  { name: "LoadMore", file: "src/load-more/load-more.tsx", props: "LoadMoreProps" },
  { name: "Table", file: "src/table/table.tsx", props: "TableProps" },
  { name: "Tabs", file: "src/tabs/tabs.tsx", props: "TabsProps" },
  { name: "DatePicker", file: "src/date-picker/date-picker.tsx", props: "DatePickerProps" },
  { name: "TimePicker", file: "src/time-picker/time-picker.tsx", props: "TimePickerProps" },
  { name: "EmptyState", file: "src/empty-state/empty-state.tsx", props: "EmptyStateProps" },
  { name: "ChatThread", file: "src/chat-thread/chat-thread.tsx", props: "ChatThreadProps" },
  { name: "ChatMessage", file: "src/chat-message/chat-message.tsx", props: "ChatMessageProps" },
  { name: "ChatComposer", file: "src/chat-composer/chat-composer.tsx", props: "ChatComposerProps" },
  { name: "WorkLog", file: "src/work-log/work-log.tsx", props: "WorkLogProps" },
  { name: "ToastProvider", file: "src/toast/toast.tsx", props: "ToastProviderProps" },
];
const HIDDEN = new Set(["children", "ref", "className", "linkProps"]);

const program = ts.createProgram(
  COMPONENTS.map((component) => component.file),
  {
    jsx: ts.JsxEmit.ReactJSX,
    strict: true,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
  },
);
const checker = program.getTypeChecker();

// ReactNode는 타입 검사기가 펼치면 긴 유니온이 되므로 적은 이름 그대로 둔다. 계약 유니온은 펼친 값을 써야 값 목록이 된다.
const REACT_NODE = /^(React\.)?ReactNode$/;
function typeText(member, source, type) {
  if (member.type && REACT_NODE.test(member.type.getText(source).trim())) return "ReactNode";
  const text = checker.typeToString(type);
  return text.includes("ReactElement<") && text.includes("Iterable<ReactNode>")
    ? "ReactNode"
    : text;
}

function readProps(file, interfaceName) {
  const source = program.getSourceFile(file);
  const declaration = source.statements.find(
    (node) => ts.isInterfaceDeclaration(node) && node.name.text === interfaceName,
  );
  if (!declaration) throw new Error(`${file}에 ${interfaceName}이 없습니다.`);
  return declaration.members
    .filter((member) => ts.isPropertySignature(member) && !HIDDEN.has(member.name.getText(source)))
    .map((member) => {
      const symbol = checker.getSymbolAtLocation(member.name);
      const type = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, member));
      const tags = symbol.getJsDocTags(checker);
      const defaultTag = tags.find((tag) => tag.name === "default");
      return {
        name: member.name.getText(source),
        type: typeText(member, source, type),
        default: defaultTag ? ts.displayPartsToString(defaultTag.text) : null,
        description: ts.displayPartsToString(symbol.getDocumentationComment(checker)) || null,
      };
    });
}

const api = COMPONENTS.map(({ name, file, props }) => ({ name, props: readProps(file, props) }));
mkdirSync("dist", { recursive: true });
writeFileSync("dist/api.json", `${JSON.stringify(api, null, 2)}\n`);
console.log(`dist/api.json: 컴포넌트 ${api.length}개`);
