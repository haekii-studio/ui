import { connect, machine, TOOLTIP_DEFAULTS } from "@haekii-studio/ui/core/tooltip";
import type { Contract } from "@haekii-studio/ui/contract";
import { normalizeProps, useMachine } from "@zag-js/react";
import { useId, type ReactElement } from "react";
import { createPortal } from "react-dom";
import { renderWithElement } from "../shared/merge-props.js";
import { useThemePortal } from "../shared/theme-portal.js";

/** 툴팁 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface TooltipProps {
  /** 띄울 설명 */
  content: string;
  /** 툴팁을 여는 요소 하나. 버튼처럼 초점을 받는 요소여야 하고 ref와 속성을 넘겨받아야 한다 */
  children: ReactElement;
  /** 처음에 띄워 둔다 */
  defaultOpen?: boolean;
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: Contract["tooltip"]["depth"];
}

/**
 * 툴팁. 감싼 요소에 마우스를 올리거나 키보드 초점이 가면 그 위에 짧은 설명을 띄운다.
 * 열고 닫기·지연·위치 계산과 tooltip 역할·aria-describedby 연결은 `@haekii-studio/ui`의 Zag.js 툴팁 기계가 맡고,
 * 생김새는 디자인 시스템 CSS(.hkui-tooltip)가 맡는다. 감싼 요소에는 여는 데 필요한 속성과 ref를 합쳐 넘긴다.
 */
export function Tooltip({ content, children, defaultOpen = false, depth }: TooltipProps) {
  const id = useId();
  const service = useMachine(machine, { ...TOOLTIP_DEFAULTS, id, defaultOpen });
  const api = connect(service, normalizeProps);
  // 부분 영역 테마([data-hkui-theme]) 안에 있으면 면을 그 영역 안에 그려 테마의 둥글기와 색을 물려받게 한다.
  const { ref: anchorRef, mounted, container } = useThemePortal();

  const tip = (
    <div {...api.getPositionerProps()} className="hkui-tooltip-positioner">
      <div {...api.getContentProps()} className="hkui-tooltip" data-depth={depth}>
        {content}
      </div>
    </div>
  );

  return (
    <>
      {renderWithElement(children, { ...api.getTriggerProps(), ref: anchorRef })}
      {mounted && createPortal(tip, container ?? document.body)}
    </>
  );
}
