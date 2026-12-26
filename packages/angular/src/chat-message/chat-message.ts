import { booleanAttribute, Component, computed, input } from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";

type ChatMessageContract = Contract["chatMessage"];

const DEFAULT_LABEL: Record<NonNullable<ChatMessageContract["sender"]>, string> = {
  user: "사용자 메시지",
  assistant: "어시스턴트 응답",
  system: "시스템 안내",
};

/**
 * 채팅 메시지. 원래 article·div 요소에 붙여 디자인 시스템 CSS(.hkui-chat-message)의 대화 한 턴으로 만든다.
 * slot="avatar"·"header"·"footer"·"actions"를 준 요소는 각 자리에 놓이고, 나머지는 본문이다.
 *
 * @example
 * ```html
 * <article hkuiChatMessage sender="user"><p>핵심 정책을 요약해 줘.</p></article>
 * <article hkuiChatMessage sender="assistant"><p>주요 정책 3가지를 정리했습니다.</p></article>
 * ```
 */
@Component({
  selector: "article[hkuiChatMessage], div[hkuiChatMessage]",
  host: {
    class: "hkui-chat-message",
    "[attr.data-sender]": "sender() ?? null",
    "[attr.data-variant]": "variant() ?? null",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-depth]": "depth() || null",
    "[attr.data-grouped]": 'grouped() ? "" : null',
    "[attr.aria-label]": "resolvedLabel()",
  },
  template: `
    <ng-content select="[slot=avatar]" />
    <div class="hkui-chat-message-main">
      <ng-content select="[slot=header]" />
      <div class="hkui-chat-message-body">
        <ng-content />
      </div>
      <ng-content select="[slot=footer]" />
    </div>
    <ng-content select="[slot=actions]" />
  `,
})
export class HkuiChatMessage {
  /**
   * 발화 주체와 배치 방향
   * @default "assistant"
   */
  readonly sender = input<ChatMessageContract["sender"]>();
  /**
   * 스타일. plain은 어시스턴트를 테두리 없는 캔버스 본문으로 둔다
   * @default "plain"
   */
  readonly variant = input<ChatMessageContract["variant"]>();
  /**
   * 글자와 여백 단계
   * @default "m"
   */
  readonly size = input<ChatMessageContract["size"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<ChatMessageContract["depth"]>();
  /** 같은 주체의 연속 메시지. 위 간격과 인접 모서리를 줄인다 */
  readonly grouped = input(false, { transform: booleanAttribute });
  /** 메시지 접근성 이름(생략하면 발화 주체에 맞는 기본 이름 사용) */
  readonly label = input<string>();

  protected readonly resolvedLabel = computed(
    () => this.label() ?? DEFAULT_LABEL[this.sender() ?? "assistant"],
  );
}
