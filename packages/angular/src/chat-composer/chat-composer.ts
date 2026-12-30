import { booleanAttribute, Component, computed, input, model, output } from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";

type ChatComposerContract = Contract["chatComposer"];

/**
 * 채팅 입력기. 자동 높이 입력 칸과 도구 모음, 원형 전송·중지 버튼을 한 면에 묶는다.
 * slot="popup"·"header"·"start"·"end"·"footer"를 준 요소는 각 자리에 놓인다.
 *
 * @example
 * ```html
 * <div hkuiChatComposer placeholder="질문이나 작업 요청" (submitted)="onSend($event)"></div>
 * ```
 */
@Component({
  selector: "div[hkuiChatComposer]",
  host: {
    class: "hkui-chat-composer-wrap",
  },
  template: `
    <ng-content select="[slot=popup]" />
    <div
      class="hkui-chat-composer"
      [attr.data-size]="size() ?? null"
      [attr.data-material]="material() || null"
      [attr.data-depth]="depth() || null"
      [attr.data-streaming]="streaming() ? '' : null"
      [attr.data-disabled]="disabled() ? '' : null"
      [attr.data-invalid]="invalid() ? '' : null"
      [attr.data-warning]="!invalid() && warning() ? '' : null"
      [attr.data-valid]="!invalid() && !warning() && valid() ? '' : null"
      [attr.data-required]="required() ? '' : null"
    >
      <ng-content select="[slot=header]" />
      <textarea
        class="hkui-chat-composer-input"
        rows="1"
        [attr.aria-label]="label()"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.required]="required() ? '' : null"
        [attr.placeholder]="placeholder()"
        [value]="value()"
        [disabled]="disabled()"
        (input)="onInput($event)"
        (keydown)="onKeyDown($event)"
      ></textarea>
      <div class="hkui-chat-composer-toolbar">
        <div class="hkui-chat-composer-start">
          <ng-content select="[slot=start]" />
        </div>
        <div class="hkui-chat-composer-end">
          <ng-content select="[slot=end]" />
          <button
            type="button"
            class="hkui-chat-composer-submit"
            [attr.aria-label]="streaming() ? stopLabel() : submitLabel()"
            [disabled]="buttonDisabled()"
            (click)="onActionClick()"
          >
            @if (streaming()) {
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
                <rect x="6.5" y="6.5" width="11" height="11" rx="2.5"></rect>
              </svg>
            } @else {
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M12 19.25V5M6.75 10l3.9-3.9a1.9 1.9 0 0 1 2.7 0l3.9 3.9"></path>
              </svg>
            }
          </button>
        </div>
      </div>
    </div>
    <ng-content select="[slot=footer]" />
  `,
})
export class HkuiChatComposer {
  /**
   * 안쪽 여백과 글자 크기 단계
   * @default "m"
   */
  readonly size = input<ChatComposerContract["size"]>();
  /**
   * 입력 면의 재질
   * @default "solid"
   */
  readonly material = input<ChatComposerContract["material"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<ChatComposerContract["depth"]>();
  /** 입력된 글자(양방향 바인딩 지원) */
  readonly value = model("");
  /**
   * 입력 안내 문구
   * @default "질문이나 작업 요청"
   */
  readonly placeholder = input("질문이나 작업 요청");
  /**
   * 입력 칸 접근성 이름(aria-label)
   * @default "메시지 입력"
   */
  readonly label = input("메시지 입력");
  /**
   * 전송 버튼 접근성 이름
   * @default "전송"
   */
  readonly submitLabel = input("전송");
  /**
   * 중지 버튼 접근성 이름
   * @default "생성 중지"
   */
  readonly stopLabel = input("생성 중지");
  /** 응답 생성 중 상태. 전송 버튼이 중지 버튼으로 바뀐다 */
  readonly streaming = input(false, { transform: booleanAttribute });
  /** 오류 상태(aria-invalid · data-invalid). 무엇이 틀렸는지는 글로 함께 알린다 */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** 경고 상태(data-warning). 오류 상태가 아닐 때 표시한다 */
  readonly warning = input(false, { transform: booleanAttribute });
  /** 성공 상태(data-valid). 오류·경고 상태가 아닐 때 표시한다 */
  readonly valid = input(false, { transform: booleanAttribute });
  /** 필수 입력(required · data-required) */
  readonly required = input(false, { transform: booleanAttribute });
  /** 비활성 상태 */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Enter 또는 전송 버튼으로 메시지를 제출할 때 발생한다 */
  readonly submitted = output<string>();
  /** 응답 생성 중 중지 버튼을 눌렀을 때 발생한다 */
  readonly stopped = output<void>();

  protected readonly buttonDisabled = computed(() =>
    this.streaming() ? this.disabled() : this.disabled() || !this.value().trim(),
  );

  protected onInput(event: Event) {
    this.value.set((event.target as HTMLTextAreaElement).value);
  }

  protected onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      this.triggerSubmit();
    }
  }

  protected onActionClick() {
    if (this.streaming()) {
      this.stopped.emit();
      return;
    }
    this.triggerSubmit();
  }

  private triggerSubmit() {
    const trimmed = this.value().trim();
    if (this.disabled() || this.streaming() || !trimmed) return;
    this.submitted.emit(trimmed);
  }
}
