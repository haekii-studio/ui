import { ToastProvider } from "@haekii-studio/ui-react";
import { Fragment, useEffect, useLayoutEffect, useRef } from "react";
import type { StageDivided, StageItem } from "@/entities/catalog/client";
import { RENDERERS, type ExampleIcons } from "@/entities/catalog/react";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface Props {
  slug: string;
  sectionId: string;
  items: StageItem[];
  fill?: boolean;
  /** 견본 사이에 긋는 구분선. Angular 무대와 같은 마크업이다. */
  divided?: StageDivided;
  icons: ExampleIcons;
  link: string;
  /** 비교 무대가 나란히 놓일 때 id 충돌을 피하는 접두사. */
  idPrefix?: string;
  /** 그릴지. 샌드박스는 다른 구현으로 바꾸는 동안에도 React 무대를 남겨 두려고 바깥에서 정한다. */
  active: boolean;
  /** 그린 결과가 DOM에 붙고 다음 그림 차례가 오면 부른다. 장면이 바뀌어 다시 그려도 다시 부른다. */
  onReady?: () => void;
}

/**
 * 샌드박스 장면 하나의 React 견본 묶음. active일 때만 DOM을 만들고, 아니면 비워 두어
 * 다른 구현을 보는 동안 불필요한 마운트와 이벤트를 피한다.
 */
export function ReactExample({
  slug,
  sectionId,
  items,
  fill,
  divided,
  icons,
  link,
  idPrefix = "react",
  active,
  onReady,
}: Props) {
  const onReadyRef = useRef(onReady);
  const render = RENDERERS[slug];

  useIsomorphicLayoutEffect(() => {
    onReadyRef.current = onReady;
  });

  // DOM에 붙은 직후(레이아웃 효과)에서 다음 그림 차례를 기다려, 브라우저가 실제로 그린 뒤 준비됐다고 알린다.
  useIsomorphicLayoutEffect(() => {
    if (!active || !render) return;
    const frame = requestAnimationFrame(() => onReadyRef.current?.());
    return () => cancelAnimationFrame(frame);
  }, [active, render, sectionId]);

  if (!active || !render) return null;

  const content = (
    <div
      className="example-items"
      data-fill={fill ? "" : undefined}
      data-single={items.length === 1 ? "" : undefined}
      data-divided={divided}
    >
      {items.map((item, index) => (
        <Fragment key={index}>
          {index > 0 && divided === "horizontal" && <hr className="hkui-divider" />}
          {index > 0 && divided === "vertical" && (
            <div
              className="hkui-divider"
              role="separator"
              aria-orientation="vertical"
              data-orientation="vertical"
            />
          )}
          <div className="example-item" data-full={item.values.fullWidth ? "" : undefined}>
            {render(item.values, {
              prefix: `${idPrefix}-${sectionId}-${index}`,
              icons,
              link,
            })}
            {item.caption && (
              <small className="example-caption">
                {item.caption.text}
                {item.caption.code && (
                  <>
                    (<code>{item.caption.code}</code>)
                  </>
                )}
              </small>
            )}
          </div>
        </Fragment>
      ))}
    </div>
  );

  return slug === "toast" ? <ToastProvider>{content}</ToastProvider> : content;
}
