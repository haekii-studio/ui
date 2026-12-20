import { Component, effect, input, signal, untracked } from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";
import {
  createDelayedProgressController,
  type DelayedProgressController,
  type PageProgressPhase,
} from "@haekii-studio/ui/core/page-transition";

type PageProgressContract = Contract["pageProgress"];

/**
 * 페이지 진행 막대. 원래 div 요소에 붙여 브라우저 뷰포트 최상단 전체 너비의 지연 진행 막대(.hkui-page-progress)로 만든다.
 * 150ms 안에 끝나는 빠른 전환에서는 띄우지 않고, 표시되면 최소 280ms 유지한 뒤 부드럽게 걷는다.
 *
 * @example
 * ```html
 * <div hkuiPageProgress [active]="transition.moving()" label="페이지를 불러오는 중"></div>
 * ```
 */
@Component({
  selector: "div[hkuiPageProgress]",
  host: {
    class: "hkui-page-progress",
    "[attr.data-phase]": "phase()",
    "[attr.data-color]": "color() ?? null",
  },
  template: `
    <span class="hkui-page-progress-track" aria-hidden="true">
      <span class="hkui-page-progress-beam"></span>
    </span>
    <span class="hkui-page-progress-status" role="status" aria-live="polite">{{
      phase() === "running" ? label() : ""
    }}</span>
  `,
})
export class HkuiPageProgress {
  /**
   * 화면 전환이나 데이터 준비가 진행 중인지 여부
   * @default false
   */
  readonly active = input(false);
  /**
   * 막대 색
   * @default "brand"
   */
  readonly color = input<PageProgressContract["color"]>();
  /**
   * 스크린 리더에 알릴 상태 문구(role="status")
   * @default "페이지를 불러오는 중"
   */
  readonly label = input("페이지를 불러오는 중");
  /**
   * 표시 전 대기 임계값(ms)
   * @default 150
   */
  readonly delay = input(150);
  /**
   * 한 번 표시된 뒤 최소 유지 시간(ms)
   * @default 280
   */
  readonly minDuration = input(280);

  protected readonly phase = signal<PageProgressPhase>("idle");
  private controller: DelayedProgressController | null = null;

  constructor() {
    effect((onCleanup) => {
      const ctrl = createDelayedProgressController({
        showAfterMs: this.delay(),
        minDurationMs: this.minDuration(),
        onPhaseChange: (next) => this.phase.set(next),
      });
      this.controller = ctrl;
      ctrl.setActive(untracked(() => this.active()));
      onCleanup(() => {
        ctrl.destroy();
        if (this.controller === ctrl) this.controller = null;
      });
    });

    effect(() => {
      this.controller?.setActive(this.active());
    });
  }
}
