import { computed, Component, Directive, input, linkedSignal } from "@angular/core";
import { avatarInitials } from "@haekii-studio/ui/core/initials";
import type { Contract } from "@haekii-studio/ui/contract";

type AvatarContract = Contract["avatar"];

/**
 * 아바타. 원래 span 요소에 붙여 디자인 시스템 CSS(.hkui-avatar)의 사진·이니셜 칸으로 만든다.
 * src가 있으면 사진을 보이고, 없거나 불러오지 못하면 이름에서 뽑은 이니셜을 대신 보인다.
 * 이니셜만 보일 때는 붙은 요소가 role="img"와 이름을 받아 스크린 리더가 누구인지 읽는다.
 *
 * @example
 * ```html
 * <span hkuiAvatar src="/people/42.jpg" name="김지현"></span>
 * <span hkuiAvatar name="Alex Morgan" color="brand"></span>
 * ```
 */
@Component({
  selector: "span[hkuiAvatar]",
  host: {
    class: "hkui-avatar",
    "[attr.role]": "showImage() || decorative() ? null : 'img'",
    "[attr.aria-label]": "showImage() || decorative() || !label() ? null : label()",
    "[attr.aria-hidden]": "!showImage() && decorative() ? 'true' : null",
    "[attr.data-color]": "color() ?? null",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-shape]": "shape() ?? null",
    "[attr.data-art]": "art() ?? null",
  },
  template: `
    @if (showImage()) {
      <img [src]="src()" [alt]="label()" (error)="failed.set(true)" />
    } @else {
      <span class="hkui-avatar-fallback" aria-hidden="true">{{ fallbackText() }}</span>
    }
  `,
})
export class HkuiAvatar {
  /** 사진 주소. 비우거나 불러오지 못하면 이니셜을 보인다 */
  readonly src = input<string>();
  /** 사람이나 대상의 이름. 접근성 이름과 이니셜의 원천 */
  readonly name = input<string>();
  /** 접근성 이름. 비우면 name을 쓰고, 빈 글자("")면 꾸밈으로 두어 읽지 않는다 */
  readonly alt = input<string>();
  /** 이니셜을 직접 정한다. 비우면 name에서 뽑는다 */
  readonly initials = input<string>();
  /**
   * 이니셜 바탕색
   * @default "neutral"
   */
  readonly color = input<AvatarContract["color"]>();
  /**
   * 크기
   * @default "m"
   */
  readonly size = input<AvatarContract["size"]>();
  /**
   * 모양
   * @default "circle"
   */
  readonly shape = input<AvatarContract["shape"]>();
  /** 이미지 표현 스타일. pixel을 주면 확대해도 픽셀 결을 유지한다 */
  readonly art = input<"3d" | "2d" | "pixel">();

  /** 사진을 불러오지 못했는지. 주소가 바뀌면 다시 시도한다. */
  protected readonly failed = linkedSignal({ source: this.src, computation: () => false });
  protected readonly showImage = computed(() => Boolean(this.src()) && !this.failed());
  protected readonly label = computed(() => this.alt() ?? this.name() ?? "");
  protected readonly decorative = computed(() => this.alt() === "");
  protected readonly fallbackText = computed(
    () => this.initials() ?? avatarInitials(this.name() ?? this.alt()),
  );
}

/**
 * 아바타 묶음. 원래 요소(div 등)에 붙여 여러 아바타를 조금씩 겹쳐 한 줄로 놓고, 이름 붙은 group으로 알린다.
 *
 * @example
 * ```html
 * <div hkuiAvatarGroup label="참여자">
 *   <span hkuiAvatar name="김지현"></span>
 *   <span hkuiAvatar name="Alex Morgan"></span>
 * </div>
 * ```
 */
@Directive({
  selector: "[hkuiAvatarGroup]",
  host: {
    class: "hkui-avatar-group",
    role: "group",
    "[attr.aria-label]": "label()",
  },
})
export class HkuiAvatarGroup {
  /** 무엇의 묶음인지(aria-label) */
  readonly label = input.required<string>();
}
