import { html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import {
  isEmptyStateLineKind,
  renderEmptyStateLineSvg,
  type EmptyStateLineKind,
} from "../../assets/empty-state";
import { HkuiElement } from "../shared/hkui-element";

/**
 * `<hkui-empty-state>` · 빈 상태. 보여 줄 내용이 없을 때 그 자리에 이유와 다음 행동을 안내한다.
 * 안에 `<div class="hkui-empty-state">`를 그리고 쓰는 쪽이 넣은 그림·제목·설명·동작을 그대로 옮긴다.
 * `scene`을 주면 화면 끝까지 펼쳐지는 순수 SVG 라인 필드 8종 중 하나가 배경으로 깔리며,
 * 테마 브랜드 색(또는 `color`)과 라이트·다크 컬러 스킴을 자동으로 따른다.
 *
 * ```html
 * <hkui-empty-state scene="empty">
 *   <h2>아직 프로젝트가 없습니다</h2>
 *   <p>첫 프로젝트를 만들어 팀과 일정을 정리해 보세요.</p>
 *   <div slot="actions"><hkui-button color="brand">새 프로젝트</hkui-button></div>
 * </hkui-empty-state>
 * ```
 *
 * @attr size - 크기
 * @attr color - 라인 필드 포인트 색
 * @attr scene - empty · search · not-found · error · unselected · all-done · no-access · offline — 내장 순수 SVG 라인 필드 장면
 */
@customElement("hkui-empty-state")
export class HkuiEmptyState extends HkuiElement {
  @property({ reflect: true }) size?: string;
  @property({ reflect: true }) color?: string;
  @property({ reflect: true }) scene?: EmptyStateLineKind;

  protected override render() {
    const lineSvg =
      this.scene && isEmptyStateLineKind(this.scene)
        ? html`<div slot="illustration" data-art="line-field" aria-hidden="true">
            ${unsafeHTML(renderEmptyStateLineSvg(this.scene))}
          </div>`
        : nothing;
    return html`<div
      class="hkui-empty-state"
      data-size=${this.size ?? nothing}
      data-color=${this.color ?? nothing}
    >
      ${lineSvg}
    </div>`;
  }

  protected override firstUpdated() {
    this.querySelector(".hkui-empty-state")!.append(...this.content);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "hkui-empty-state": HkuiEmptyState;
  }
}
