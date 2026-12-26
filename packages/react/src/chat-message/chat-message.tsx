import type { Contract } from "@haekii-studio/ui/contract";
import type { HTMLAttributes, ReactNode } from "react";

type ChatMessageContract = Contract["chatMessage"];

const DEFAULT_LABEL: Record<NonNullable<ChatMessageContract["sender"]>, string> = {
  user: "사용자 메시지",
  assistant: "어시스턴트 응답",
  system: "시스템 안내",
};

/** 채팅 메시지 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface ChatMessageProps extends HTMLAttributes<HTMLElement> {
  /**
   * 발화 주체와 배치 방향
   * @default "assistant"
   */
  sender?: ChatMessageContract["sender"];
  /**
   * 스타일. plain은 어시스턴트를 테두리 없는 캔버스 본문으로 둔다
   * @default "plain"
   */
  variant?: ChatMessageContract["variant"];
  /**
   * 글자와 여백 단계
   * @default "m"
   */
  size?: ChatMessageContract["size"];
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  depth?: ChatMessageContract["depth"];
  /** 같은 주체의 연속 메시지. 위 간격과 인접 모서리를 줄인다 */
  grouped?: boolean;
  /** 메시지 접근성 이름(생략하면 발화 주체에 맞는 기본 이름 사용) */
  label?: string;
  /** 선택 아바타 자리 */
  avatar?: ReactNode;
  /** 작업 로그·발신자 머리말 자리 */
  header?: ReactNode;
  /** 시각·모델·인라인 카드 푸터 자리 */
  footer?: ReactNode;
  /** 호버·초점 때 나타나는 복사·재시도 동작 자리 */
  actions?: ReactNode;
  children?: ReactNode;
}

/**
 * 채팅 메시지. 대화 한 턴을 사용자 말풍선·어시스턴트 산문·시스템 안내 형식으로 표시한다.
 */
export function ChatMessage({
  sender,
  variant,
  size,
  depth,
  grouped,
  label,
  avatar,
  header,
  footer,
  actions,
  className,
  children,
  ...rest
}: ChatMessageProps) {
  const senderKey = sender ?? "assistant";
  const ariaLabel = label ?? rest["aria-label"] ?? DEFAULT_LABEL[senderKey];
  return (
    <article
      {...rest}
      className={className ? `hkui-chat-message ${className}` : "hkui-chat-message"}
      data-sender={sender}
      data-variant={variant}
      data-size={size}
      data-depth={depth}
      data-grouped={grouped ? "" : undefined}
      aria-label={ariaLabel}
    >
      {avatar !== undefined && <div slot="avatar">{avatar}</div>}
      <div className="hkui-chat-message-main">
        {header !== undefined && <div slot="header">{header}</div>}
        <div className="hkui-chat-message-body">{children}</div>
        {footer !== undefined && <div slot="footer">{footer}</div>}
      </div>
      {actions !== undefined && <div slot="actions">{actions}</div>}
    </article>
  );
}
