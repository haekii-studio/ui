import type { Contract } from "@haekii-studio/ui/contract";
import {
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type KeyboardEventHandler,
  type ReactNode,
  type Ref,
} from "react";
import { useFieldControl } from "../field/field.js";

type ChatComposerContract = Contract["chatComposer"];

/** 채팅 입력기 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface ChatComposerProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange" | "onSubmit" | "onKeyDown"
> {
  /**
   * 안쪽 여백과 글자 크기 단계
   * @default "m"
   */
  size?: ChatComposerContract["size"];
  /**
   * 입력 면의 재질
   * @default "solid"
   */
  material?: ChatComposerContract["material"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: ChatComposerContract["depth"];
  /** 제어 모드 입력 값 */
  value?: string;
  /** 비제어 모드 초기 입력 값 */
  defaultValue?: string;
  /** 입력 값이 바뀔 때 호출한다 */
  onValueChange?: (value: string) => void;
  /** Enter 또는 전송 버튼으로 메시지를 제출할 때 호출한다 */
  onSubmit?: (value: string) => void;
  /** 응답 생성 중 중지 버튼을 눌렀을 때 호출한다 */
  onStop?: () => void;
  /** 입력 칸 keydown 핸들러. preventDefault()를 호출하면 기본 Enter 전송을 건너뛴다 */
  onKeyDown?: KeyboardEventHandler<HTMLTextAreaElement>;
  /**
   * 입력 안내 문구
   * @default "질문이나 작업 요청"
   */
  placeholder?: string;
  /**
   * 입력 칸 접근성 이름(aria-label)
   * @default "메시지 입력"
   */
  label?: string;
  /**
   * 전송 버튼 접근성 이름
   * @default "전송"
   */
  submitLabel?: string;
  /**
   * 중지 버튼 접근성 이름
   * @default "생성 중지"
   */
  stopLabel?: string;
  /** 응답 생성 중 상태. 전송 버튼이 중지 버튼으로 바뀐다 */
  streaming?: boolean;
  /** 오류 상태(aria-invalid · data-invalid). 무엇이 틀렸는지는 글로 함께 알린다 */
  invalid?: boolean;
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  warning?: boolean;
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  valid?: boolean;
  /** 필수 입력(required · data-required) */
  required?: boolean;
  /** 비활성 상태 */
  disabled?: boolean;
  /** 입력기 바로 위에 띄우는 팝업 자리(슬래시 명령·멘션 목록 등) */
  popup?: ReactNode;
  /** 입력 칸 위 첨부 파일·컨텍스트 칩 자리 */
  header?: ReactNode;
  /** 하단 툴바 왼쪽 조작 자리 */
  start?: ReactNode;
  /** 전송 버튼 왼쪽 조작 자리(모델 선택기 등) */
  end?: ReactNode;
  /** 입력기 아래 조용한 보조 바 자리(실행 권한·안내 등) */
  footer?: ReactNode;
  /** 안쪽 textarea 참조 */
  textareaRef?: Ref<HTMLTextAreaElement>;
}

/**
 * 채팅 입력기. 자동 높이 입력 칸과 도구 모음, 원형 전송·중지 버튼을 한 면에 묶는다.
 */
export function ChatComposer({
  size,
  material,
  depth,
  value,
  defaultValue = "",
  onValueChange,
  onSubmit,
  onStop,
  onKeyDown,
  placeholder = "질문이나 작업 요청",
  label = "메시지 입력",
  submitLabel = "전송",
  stopLabel = "생성 중지",
  streaming = false,
  invalid,
  warning,
  valid,
  required,
  disabled,
  popup,
  header,
  start,
  end,
  footer,
  textareaRef,
  id,
  className,
  ...rest
}: ChatComposerProps) {
  const field = useFieldControl({ id, required, disabled }, invalid, { warning, valid });
  const isDisabled = Boolean(field.disabled);
  const [innerValue, setInnerValue] = useState(defaultValue);
  const currentValue = value !== undefined ? value : innerValue;

  const updateValue = (next: string) => {
    if (value === undefined) setInnerValue(next);
    onValueChange?.(next);
  };

  const triggerSubmit = () => {
    const trimmed = currentValue.trim();
    if (isDisabled || streaming || !trimmed) return;
    onSubmit?.(trimmed);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      triggerSubmit();
    }
  };

  const handleActionClick = () => {
    if (streaming) {
      onStop?.();
      return;
    }
    triggerSubmit();
  };

  const canSubmit = !isDisabled && Boolean(currentValue.trim());
  const buttonDisabled = streaming ? isDisabled : !canSubmit;

  return (
    <div
      {...rest}
      className={className ? `hkui-chat-composer-wrap ${className}` : "hkui-chat-composer-wrap"}
    >
      {popup !== undefined && <div slot="popup">{popup}</div>}
      <div
        className="hkui-chat-composer"
        data-size={size}
        data-material={material}
        data-depth={depth}
        data-streaming={streaming ? "" : undefined}
        data-disabled={isDisabled ? "" : undefined}
        data-invalid={field["aria-invalid"] ? "" : undefined}
        data-warning={field["data-warning"]}
        data-valid={field["data-valid"]}
        data-required={field.required ? "" : undefined}
      >
        {header !== undefined && <div slot="header">{header}</div>}
        <textarea
          ref={textareaRef}
          id={field.id}
          className="hkui-chat-composer-input"
          rows={1}
          aria-label={label}
          aria-describedby={field["aria-describedby"]}
          aria-invalid={field["aria-invalid"]}
          required={field.required}
          placeholder={placeholder}
          value={currentValue}
          disabled={isDisabled}
          onChange={(event) => updateValue(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <div className="hkui-chat-composer-toolbar">
          <div className="hkui-chat-composer-start">{start}</div>
          <div className="hkui-chat-composer-end">
            {end}
            <button
              type="button"
              className="hkui-chat-composer-submit"
              aria-label={streaming ? stopLabel : submitLabel}
              disabled={buttonDisabled}
              onClick={handleActionClick}
            >
              {streaming ? (
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
                  <rect x="6.5" y="6.5" width="11" height="11" rx="2.5" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M12 19.25V5M6.75 10l3.9-3.9a1.9 1.9 0 0 1 2.7 0l3.9 3.9" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
      {footer !== undefined && <div slot="footer">{footer}</div>}
    </div>
  );
}
