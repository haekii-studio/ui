// 사이트 속성 표가 읽는 dist/api.json을 만든다. 손으로 적지 않고 디렉티브·컴포넌트 소스의 input()·model()·output()에서 읽는다.
//   - 이름·설명·기본값: input()으로 만든 필드와 그 JSDoc(@default)
//   - 값: 필드를 불렀을 때 돌려주는 타입(디자인 시스템 계약의 유니온이면 값 목록이 된다)
import { mkdirSync, writeFileSync } from "node:fs";
import ts from "typescript";

const DIRECTIVES = [
  { name: "HkuiButton", file: "src/button/button.ts" },
  { name: "HkuiSegmentedControl", file: "src/segmented-control/segmented-control.ts" },
  { name: "HkuiSelect", file: "src/select/select.ts" },
  { name: "HkuiCombobox", file: "src/combobox/combobox.ts" },
  { name: "HkuiPopover", file: "src/popover/popover.ts" },
  { name: "HkuiDrawer", file: "src/drawer/drawer.ts" },
  { name: "HkuiBottomSheet", file: "src/bottom-sheet/bottom-sheet.ts" },
  { name: "HkuiTextField", file: "src/text-field/text-field.ts" },
  { name: "HkuiTextFieldControl", file: "src/text-field/text-field.ts" },
  { name: "HkuiCheckbox", file: "src/checkbox/checkbox.ts" },
  { name: "HkuiSwitch", file: "src/switch/switch.ts" },
  { name: "HkuiRadioGroup", file: "src/radio-group/radio-group.ts" },
  { name: "HkuiModalDialog", file: "src/modal-dialog/modal-dialog.ts" },
  { name: "HkuiAlertDialog", file: "src/alert-dialog/alert-dialog.ts" },
  { name: "HkuiDropdownMenu", file: "src/dropdown-menu/dropdown-menu.ts" },
  { name: "HkuiTooltip", file: "src/tooltip/tooltip.ts" },
  { name: "HkuiSpinner", file: "src/spinner/spinner.ts" },
  { name: "HkuiProgressBar", file: "src/progress-bar/progress-bar.ts" },
  { name: "HkuiPageProgress", file: "src/page-progress/page-progress.ts" },
  { name: "HkuiSkeleton", file: "src/skeleton/skeleton.ts" },
  { name: "HkuiToaster", file: "src/toast/toast.ts" },
  { name: "HkuiCallout", file: "src/callout/callout.ts" },
  { name: "HkuiCard", file: "src/card/card.ts" },
  { name: "HkuiBadge", file: "src/badge/badge.ts" },
  { name: "HkuiDivider", file: "src/divider/divider.ts" },
  { name: "HkuiAvatar", file: "src/avatar/avatar.ts" },
  { name: "HkuiAvatarGroup", file: "src/avatar/avatar.ts" },
  { name: "HkuiTextarea", file: "src/textarea/textarea.ts" },
  { name: "HkuiField", file: "src/field/field.ts" },
  { name: "HkuiFieldGroup", file: "src/field/field.ts" },
  { name: "HkuiSidebarNavigation", file: "src/sidebar-navigation/sidebar-navigation.ts" },
  { name: "HkuiBreadcrumb", file: "src/breadcrumb/breadcrumb.ts" },
  { name: "HkuiPagination", file: "src/pagination/pagination.ts" },
  { name: "HkuiLoadMore", file: "src/load-more/load-more.ts" },
  { name: "HkuiTable", file: "src/table/table.ts" },
  { name: "HkuiTabs", file: "src/tabs/tabs.ts" },
  { name: "HkuiTabsTab", file: "src/tabs/tabs.ts" },
  { name: "HkuiTabsPanel", file: "src/tabs/tabs.ts" },
  { name: "HkuiDatePicker", file: "src/date-picker/date-picker.ts" },
  { name: "HkuiTimePicker", file: "src/time-picker/time-picker.ts" },
  { name: "HkuiEmptyState", file: "src/empty-state/empty-state.ts" },
  { name: "HkuiChatThread", file: "src/chat-thread/chat-thread.ts" },
  { name: "HkuiChatMessage", file: "src/chat-message/chat-message.ts" },
  { name: "HkuiChatComposer", file: "src/chat-composer/chat-composer.ts" },
  { name: "HkuiWorkLog", file: "src/work-log/work-log.ts" },
];

const program = ts.createProgram(
  DIRECTIVES.map((directive) => directive.file),
  {
    strict: true,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
  },
);
const checker = program.getTypeChecker();

// input()·input.required()·model()로 만든 필드가 바깥에서 주는 값이고, output()으로 만든 필드가 바깥에 알리는 이벤트다.
const isInputCall = (node) =>
  node &&
  ts.isCallExpression(node) &&
  ["input", "input.required", "model"].includes(node.expression.getText());
const isOutputCall = (node) =>
  node && ts.isCallExpression(node) && node.expression.getText() === "output";

function readDirective(file, className) {
  const source = program.getSourceFile(file);
  const declaration = source.statements.find(
    (node) => ts.isClassDeclaration(node) && node.name?.text === className,
  );
  if (!declaration) throw new Error(`${file}에 ${className}이 없습니다.`);
  const selector = declaration.modifiers
    ?.find(ts.isDecorator)
    ?.getText(source)
    .match(/selector:\s*"([^"]+)"/)?.[1];
  const inputs = declaration.members
    .filter(
      (member) =>
        ts.isPropertyDeclaration(member) &&
        (isInputCall(member.initializer) || isOutputCall(member.initializer)),
    )
    .map((member) => {
      const symbol = checker.getSymbolAtLocation(member.name);
      const description = ts.displayPartsToString(symbol.getDocumentationComment(checker)) || null;
      // 이벤트는 템플릿에 쓰는 모양 그대로 (이름)으로 적고, 형식은 보내는 값의 형식이다.
      if (isOutputCall(member.initializer))
        return {
          name: `(${member.name.getText(source)})`,
          type: member.initializer.typeArguments?.[0]?.getText(source) ?? "void",
          default: null,
          description,
        };
      const signal = checker.getTypeOfSymbolAtLocation(symbol, member);
      const [call] = checker.getSignaturesOfType(signal, ts.SignatureKind.Call);
      const type = checker.getNonNullableType(call.getReturnType());
      const defaultTag = symbol.getJsDocTags(checker).find((tag) => tag.name === "default");
      return {
        name: member.name.getText(source),
        type: checker.typeToString(type),
        default: defaultTag ? ts.displayPartsToString(defaultTag.text) : null,
        description,
      };
    });
  return { name: className, selector: selector ?? null, props: inputs };
}

const api = DIRECTIVES.map(({ name, file }) => readDirective(file, name));
mkdirSync("dist", { recursive: true });
writeFileSync("dist/api.json", `${JSON.stringify(api, null, 2)}\n`);
console.log(`dist/api.json: 디렉티브 ${api.length}개`);
