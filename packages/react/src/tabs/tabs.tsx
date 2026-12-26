import { connect, machine, TABS_DEFAULTS, type Api } from "@haekii-studio/ui/core/tabs";
import type { Contract } from "@haekii-studio/ui/contract";
import { normalizeProps, useMachine, type PropTypes } from "@zag-js/react";
import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { mergeProps } from "../shared/merge-props.js";

type TabsContract = Contract["tabs"];

/** 데이터로 그리는 탭 하나. */
export interface TabItem {
  /** 탭 값. 고른 값으로 주고받는다 */
  value: string;
  /** 탭 이름 */
  label: ReactNode;
  /** 이름 앞 아이콘. aria-hidden으로 둔다 */
  icon?: ReactNode;
  /** 이름 끝 개수·상태 표지 */
  badge?: ReactNode;
  /** 비활성. 방향키로 옮길 때 건너뛴다 */
  disabled?: boolean;
  /** 패널 내용. 하나도 없으면 탭 목록만 그린다 */
  content?: ReactNode;
}

/** 탭 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface TabsProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "onChange" | "children"
> {
  /** 탭 목록. 패널을 직접 그려야 하면 대신 children에 TabsList·TabsTab·TabsPanel을 넣는다 */
  items?: readonly TabItem[];
  /** 고른 탭의 값. 주면 바깥에서 다루고(제어), 없으면 컴포넌트가 기억한다 */
  value?: string;
  /** 처음 고른 탭의 값. 없으면 처음 쓸 수 있는 탭 */
  defaultValue?: string;
  /** 사용자가 다른 탭을 고를 때 */
  onValueChange?: (value: string) => void;
  /**
   * 스타일
   * @default "plain"
   */
  variant?: TabsContract["variant"];
  /**
   * 크기
   * @default "m"
   */
  size?: TabsContract["size"];
  /**
   * 탭 목록 방향
   * @default "horizontal"
   */
  orientation?: TabsContract["orientation"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: TabsContract["depth"];
  /** 탭 목록의 이름(aria-label) */
  label?: string;
  /** items 대신 그릴 탭 목록과 패널 */
  children?: ReactNode;
}

/** 탭 부품이 Tabs에서 받는 값. */
interface TabsContextValue {
  api: Api<PropTypes>;
  vertical: boolean;
  /** Tab 초점을 받을 탭의 값. 고른 탭이 없거나 막혀 있으면 처음 쓸 수 있는 탭 */
  reachable: string | undefined;
  /** 패널이 있는 탭의 값. 패널이 없는 탭은 없는 패널을 가리키지 않는다 */
  panels: ReadonlyMap<string, true>;
  registerTab: (value: string, disabled: boolean) => () => void;
  registerPanel: (value: string) => () => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(part: string) {
  const context = useContext(TabsContext);
  if (!context) throw new Error(`${part}는 Tabs 안에서 써야 합니다.`);
  return context;
}

/** 값을 하나씩 더하고 빼는 모음. 더한 순서(그려진 순서)를 지킨다. */
function useRegistry<T>() {
  const [entries, setEntries] = useState<ReadonlyMap<string, T>>(new Map());
  const register = useCallback((key: string, value: T) => {
    setEntries((current) => new Map(current).set(key, value));
    return () =>
      setEntries((current) => {
        const next = new Map(current);
        next.delete(key);
        return next;
      });
  }, []);
  return [entries, register] as const;
}

/**
 * 탭. 같은 화면 안에서 여러 보기나 패널을 오간다. 디자인 시스템 탭 목록 마크업(.hkui-tabs)을 그리고,
 * 고른 값·키보드 이동·id 연결·패널 표시는 `@haekii-studio/ui`의 Zag.js 탭 기계가 맡는다.
 * 방향키·Home·End로 옮기면 바로 고르고 비활성 탭은 건너뛴다.
 */
export function Tabs({
  items,
  value,
  defaultValue,
  onValueChange,
  variant,
  size,
  orientation,
  depth,
  label,
  className,
  children,
  ...rest
}: TabsProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue);
  // 그려진 탭(값 → 비활성)과 패널. 조합 부품으로 그려도 처음 쓸 수 있는 탭과 패널 유무를 알 수 있게 부품이 스스로 알린다.
  const [tabs, registerTab] = useRegistry<boolean>();
  const [panels, registerPanelEntry] = useRegistry<true>();
  const registerPanel = useCallback(
    (panelValue: string) => registerPanelEntry(panelValue, true),
    [registerPanelEntry],
  );
  const firstEnabled = [...tabs].find(([, disabled]) => !disabled)?.[0];
  // 고른 값이 없으면 처음 쓸 수 있는 탭을 고른다. 이렇게 저절로 고른 값은 알리지 않는다(Angular의 valueChange와 같다).
  const current = (value !== undefined ? value : inner) ?? firstEnabled ?? null;
  const vertical = orientation === "vertical";

  // 오른쪽에서 왼쪽으로 쓰는 문서에서는 좌우 방향키가 뒤바뀐다.
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr");
  const rootRef = useCallback((element: HTMLDivElement | null) => {
    if (element) setDir(getComputedStyle(element).direction === "rtl" ? "rtl" : "ltr");
  }, []);

  const service = useMachine(machine, {
    ...TABS_DEFAULTS,
    id,
    value: current,
    orientation: vertical ? "vertical" : "horizontal",
    dir,
    translations: { listLabel: label },
    onValueChange: ({ value: next }) => {
      if (next === current) return;
      if (value === undefined) setInner(next);
      onValueChange?.(next);
    },
  });
  const api = connect(service, normalizeProps);
  // 고른 탭이 Tab 초점을 받는다. 고른 탭이 없거나 막혀 있으면 처음 쓸 수 있는 탭이 받는다.
  const reachable = current !== null && tabs.get(current) === false ? current : firstEnabled;

  return (
    <TabsContext.Provider value={{ api, vertical, reachable, panels, registerTab, registerPanel }}>
      <div
        {...rest}
        ref={rootRef}
        className={className ? `hkui-tabs ${className}` : "hkui-tabs"}
        data-variant={variant}
        data-size={size}
        data-orientation={orientation}
        data-depth={depth}
      >
        {items ? (
          <>
            <TabsList>
              {items.map((item) => (
                <TabsTab key={item.value} value={item.value} disabled={item.disabled}>
                  {item.icon}
                  {item.label}
                  {item.badge}
                </TabsTab>
              ))}
            </TabsList>
            {items.map(
              (item) =>
                item.content !== undefined && (
                  <TabsPanel key={item.value} value={item.value}>
                    {item.content}
                  </TabsPanel>
                ),
            )}
          </>
        ) : (
          children
        )}
      </div>
    </TabsContext.Provider>
  );
}

/** 탭 목록 속성. */
export type TabsListProps = HTMLAttributes<HTMLDivElement>;

/** 탭 목록(.hkui-tabs-list). 이름은 Tabs의 label을 따르고, aria-label을 주면 그것을 쓴다. */
export function TabsList({ className, ...rest }: TabsListProps) {
  const { api, vertical } = useTabsContext("TabsList");
  return (
    <div
      {...mergeProps(api.getListProps(), rest)}
      className={className ? `hkui-tabs-list ${className}` : "hkui-tabs-list"}
      // 가로가 기본 방향이므로 세로일 때만 알린다.
      aria-orientation={vertical ? "vertical" : undefined}
    />
  );
}

/** 탭 하나 속성. */
export interface TabsTabProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value"> {
  /** 탭 값. 같은 value의 패널과 잇는다 */
  value: string;
  /** 비활성. 방향키로 옮길 때 건너뛴다 */
  disabled?: boolean;
}

/** 탭 하나(.hkui-tabs-tab). value로 패널과 잇는다. */
export function TabsTab({ value, disabled = false, className, ...rest }: TabsTabProps) {
  const { api, reachable, panels, registerTab } = useTabsContext("TabsTab");
  useLayoutEffect(() => registerTab(value, disabled), [registerTab, value, disabled]);
  const props = api.getTriggerProps({ value, disabled });
  return (
    <button
      {...mergeProps(props, rest)}
      className={className ? `hkui-tabs-tab ${className}` : "hkui-tabs-tab"}
      // zag는 고른 탭에만 aria-controls를 둔다. 패널이 있는 탭은 모두 자기 패널을 가리키고,
      // 패널이 없는 탭(목록만 쓰는 경우)은 없는 id를 가리키지 않도록 뺀다.
      aria-controls={panels.has(value) ? api.getContentProps({ value }).id : undefined}
      tabIndex={value === reachable && !disabled ? 0 : -1}
    />
  );
}

/** 패널 속성. */
export interface TabsPanelProps extends HTMLAttributes<HTMLDivElement> {
  /** 패널 값. 같은 value의 탭을 고르면 보인다 */
  value: string;
}

/** 패널(.hkui-tabs-panel). 같은 value의 탭을 고르면 보인다. */
export function TabsPanel({ value, className, ...rest }: TabsPanelProps) {
  const { api, registerPanel } = useTabsContext("TabsPanel");
  useLayoutEffect(() => registerPanel(value), [registerPanel, value]);
  return (
    <div
      {...mergeProps(api.getContentProps({ value }), rest)}
      className={className ? `hkui-tabs-panel ${className}` : "hkui-tabs-panel"}
    />
  );
}
