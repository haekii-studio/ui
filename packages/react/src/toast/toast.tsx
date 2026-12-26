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
  type Store,
} from "@haekii-studio/ui/core/toast";
import type { Contract } from "@haekii-studio/ui/contract";
import { normalizeProps, useMachine } from "@zag-js/react";
import {
  createContext,
  useCallback,
  useContext,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useIconSvg } from "../shared/icons.js";
import { omitProps } from "../shared/merge-props.js";
import { useThemePortal } from "../shared/theme-portal.js";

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
   * 제목 앞 아이콘. 요소나 SVG 문자열을 주면 그 아이콘을, false나 null이면 아이콘 없이 띄운다.
   * 생략하면 색에 맞는 기본 아이콘(brand·info 정보 · success · warning · danger)을 쓰고, neutral은 아이콘이 없다
   */
  icon?: ReactNode | false;
  /** 되돌리기 같은 동작 하나. 누르면 토스트도 닫힌다 */
  action?: { label: string; onClick: () => void };
  /** 스스로 닫히기까지 걸리는 시간(ms). 0이면 닫기 버튼으로만 닫힌다. 기본 5000 */
  duration?: number;
}

/** 토스트 알림판 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface ToastProviderProps {
  /**
   * 알림판 이름(aria-label)
   * @default "알림"
   */
  label?: string;
  children?: ReactNode;
}

/** 알림판 저장소와, zag 저장소에 담지 않는 React 아이콘(토스트 id별). */
interface ToastContextValue {
  store: Store<string>;
  icons: Map<string, ReactNode>;
}

const StoreContext = createContext<ToastContextValue | null>(null);

let nextIconId = 0;

/** 알림판 저장소에 든 토스트 하나(zag 토스트 기계에 넘길 값). */
type ToastData = Options<string> & { id: string };

/**
 * 토스트 알림판. 앱을 한 번 감싸 두면 안쪽 어디서든 useToast()로 결과 알림을 띄운다.
 * 표준 규약대로 알림판(.hkui-toaster)을 처음부터 popover로 띄워 두고 aria-live="polite"로 읽힌다.
 * 새 토스트는 아래에 쌓이고, 알림판에 마우스를 올리거나 초점이 들어가 있는 동안에는 모든 토스트가 기다린다.
 * 대기열·쌓기·멈추기·닫기는 `@haekii-studio/ui`의 Zag.js 토스트 기계가, 생김새는 디자인 시스템 CSS가 맡는다.
 */
export function ToastProvider({ label = "알림", children }: ToastProviderProps) {
  const [value] = useState<ToastContextValue>(() => ({
    store: createHkuiToastStore(),
    icons: new Map(),
  }));
  const { store } = value;
  // 부분 영역 테마([data-hkui-theme]) 안에 있으면 알림판을 그 영역 안에 그려 테마 재질을 물려받게 한다.
  const { ref: anchorRef, mounted, container } = useThemePortal();
  return (
    <StoreContext.Provider value={value}>
      {children}
      <span ref={anchorRef} hidden />
      {mounted && createPortal(<Toaster store={store} label={label} />, container ?? document.body)}
    </StoreContext.Provider>
  );
}

/** 알림판. 저장소의 토스트를 읽어 그리고, 처음 붙을 때 popover로 띄운다. */
function Toaster({ store, label }: { store: Store<string>; label: string }) {
  const id = useId();
  const service = useMachine(group.machine, { id, store });
  const api = group.connect(service, normalizeProps);
  // 알림판 자리와 쌓는 방향은 .hkui-toaster CSS가 정한다. zag의 고정 좌표·z-index와 단축키가 붙은 이름은 쓰지 않는다.
  const groupProps = omitProps(api.getGroupProps({ label }), ["style", "aria-label"]);
  const show = useCallback((node: HTMLElement | null) => {
    if (node && !node.matches(":popover-open")) node.showPopover();
  }, []);
  const toasts = api.getToasts() as ToastData[];
  return (
    <section
      {...groupProps}
      ref={show}
      className="hkui-toaster"
      aria-label={label}
      popover="manual"
    >
      {/* 저장소 순서(새것이 앞)를 뒤집어, 새 토스트가 아래에 오게 한다. 순서(index)는 새것이 0이다. */}
      {toasts
        .map((toast, index) => (
          <ToastItem key={toast.id} toast={toast} index={index} parent={service} />
        ))
        .reverse()}
    </section>
  );
}

/** 토스트 하나. 쌓는 배치·역할·이름은 디자인 시스템 CSS와 알림판이 정하므로 zag의 것 중 일부를 뺀다. */
function ToastItem({
  toast,
  index,
  parent,
}: {
  toast: ToastData;
  index: number;
  parent: GroupService;
}) {
  const service = useMachine(machine, {
    ...toast,
    parent,
    index,
    translations: { closeTriggerLabel: "알림 닫기" },
  });
  const api = connect(service, normalizeProps);
  // 겹쳐 쌓는 절대 위치 좌표와 애니메이션 변수(style)는 .hkui-toaster가 세로 flex로 쌓으므로 쓰지 않는다.
  // 알림판이 이미 aria-live="polite"라 토스트마다 status를 주면 두 번 읽힌다. 위험 토스트만 role="alert"를 준다.
  // 역할이 없는 요소에는 이름(aria-labelledby·aria-describedby)을 붙이지 못한다. 내용은 알림판이 그대로 읽는다.
  // 토스트 면 자체는 Tab 초점을 받지 않는다. 안의 버튼에 초점이 있을 때 Esc로 닫는 것은 그대로 된다.
  const rootProps = omitProps(api.getRootProps(), [
    "style",
    "role",
    "aria-labelledby",
    "aria-describedby",
    "tabIndex",
  ]);
  const meta = toast.meta as HkuiToastMeta | undefined;
  const color = meta?.color;
  const custom = useContext(StoreContext)?.icons.get(toast.id);
  const closeIcon = useIconSvg("close");
  return (
    <div
      {...rootProps}
      className="hkui-toast"
      data-color={color && color !== "neutral" ? color : undefined}
      data-material={meta?.material}
      data-depth={meta?.depth}
      role={color === "danger" ? "alert" : undefined}
    >
      <ToastIcon custom={custom} meta={meta} />
      <p {...api.getTitleProps()} className="hkui-toast-title">
        {toast.title}
      </p>
      {toast.description && (
        <p {...api.getDescriptionProps()} className="hkui-toast-description">
          {toast.description}
        </p>
      )}
      {toast.action && (
        <button
          {...api.getActionTriggerProps()}
          className="hkui-toast-action hkui-button"
          data-variant="outlined"
          data-size="s"
        >
          {toast.action.label}
        </button>
      )}
      <button
        {...api.getCloseTriggerProps()}
        className="hkui-toast-close"
        dangerouslySetInnerHTML={{ __html: closeIcon }}
      />
    </div>
  );
}

/** 제목 앞 아이콘. 쓰는 쪽 요소, SVG 문자열, 색에 맞는 기본 아이콘 순으로 고른다. 꾸밈이라 aria-hidden으로 둔다. */
function ToastIcon({ custom, meta }: { custom: ReactNode; meta: HkuiToastMeta | undefined }) {
  const slot =
    custom === undefined && meta?.icon === undefined ? getStatusIconSlot(meta?.color) : undefined;
  const markup = useIconSvg(slot);
  if (custom !== undefined)
    return (
      <span className="hkui-toast-icon" aria-hidden="true">
        {custom}
      </span>
    );
  const svg = meta?.icon || markup;
  if (!svg) return null;
  return (
    <span
      className="hkui-toast-icon"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

/** 토스트를 띄우고 닫는다. ToastProvider 안에서 쓴다. */
export function useToast() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useToast()는 ToastProvider 안에서 써야 합니다.");
  const { store, icons } = context;
  return useMemo(
    () => ({
      /** 토스트를 띄우고, 닫을 때 쓸 id를 돌려준다. */
      show({ icon, ...options }: ToastOptions): string {
        // 이미 사라진 토스트의 React 아이콘은 지운다.
        const visible = new Set(store.getVisibleToasts().map((toast) => toast.id));
        for (const id of icons.keys()) if (!visible.has(id)) icons.delete(id);
        // 문자열·false·생략은 zag meta에 그대로 담고, React 요소는 meta 밖에 토스트 id로 둔다.
        if (icon === undefined || typeof icon === "string")
          return store.create(toZagToastOptions({ ...options, icon }));
        if (icon === null || typeof icon === "boolean")
          return store.create(toZagToastOptions({ ...options, icon: false }));
        const id = `hkui-toast-icon-${++nextIconId}`;
        icons.set(id, icon);
        return store.create(toZagToastOptions({ ...options, id }));
      },
      /** 토스트를 닫는다. 나가는 움직임을 위해 잠시 뒤에 지운다. */
      dismiss(id: string) {
        store.dismiss(id);
      },
    }),
    [store, icons],
  );
}
