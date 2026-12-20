import { html, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import {
  createDelayedProgressController,
  type DelayedProgressController,
  type PageProgressPhase,
} from "../../core/utils/page-transition";
import { HkuiElement } from "../shared/hkui-element";

/**
 * `<hkui-page-progress>` · 페이지 진행 막대. SPA 화면 전환이나 데이터 준비가 길어질 때
 * 기존 화면을 유지한 채 브라우저 뷰포트 최상단에 얇은 진행 막대를 띄운다.
 * 150ms 안에 끝나면 표시하지 않고, 한 번 표시되면 최소 280ms 유지한 뒤 부드럽게 정리한다.
 *
 * ```html
 * <hkui-page-progress active label="페이지를 불러오는 중"></hkui-page-progress>
 * ```
 *
 * @attr active - 진행 중 여부. true일 때 지연 임계값(delay) 뒤에 표시한다
 * @attr color - 막대 색
 * @attr label - 스크린 리더 상태 문구(role="status"). 기본 "페이지를 불러오는 중"
 * @attr delay - 표시 전 대기 시간(ms). 기본 150
 * @attr min-duration - 한 번 표시된 뒤 최소 유지 시간(ms). 기본 280
 */
@customElement("hkui-page-progress")
export class HkuiPageProgress extends HkuiElement {
  @property({ type: Boolean, reflect: true }) active = false;
  @property({ reflect: true }) color?: string;
  @property() label = "페이지를 불러오는 중";
  @property({ type: Number }) delay = 150;
  @property({ type: Number, attribute: "min-duration" }) minDuration = 280;

  @state() private phase: PageProgressPhase = "idle";

  private controller: DelayedProgressController | null = null;

  private rebuildController() {
    this.controller?.destroy();
    this.phase = "idle";
    this.controller = createDelayedProgressController({
      showAfterMs: this.delay,
      minDurationMs: this.minDuration,
      onPhaseChange: (next) => {
        this.phase = next;
      },
    });
    this.controller.setActive(this.active);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.controller?.destroy();
    this.controller = null;
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    if (!this.controller || changed.has("delay") || changed.has("minDuration")) {
      this.rebuildController();
      return;
    }
    if (changed.has("active")) {
      this.controller.setActive(this.active);
    }
  }

  protected override render() {
    const statusText = this.phase === "running" ? this.label || "페이지를 불러오는 중" : "";
    return html`<div
      class="hkui-page-progress"
      data-phase=${this.phase}
      data-color=${this.color ?? nothing}
    >
      <span class="hkui-page-progress-track" aria-hidden="true">
        <span class="hkui-page-progress-beam"></span>
      </span>
      <span class="hkui-page-progress-status" role="status" aria-live="polite">${statusText}</span>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "hkui-page-progress": HkuiPageProgress;
  }
}
