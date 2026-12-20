import { nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { HkuiElement } from "../shared/hkui-element";

/**
 * `<hkui-select>` · 셀렉트. 쓰는 쪽이 안에 둔 진짜 `<select>`에 디자인 시스템 모양(.hkui-select)을 입힌다.
 * 스크립트가 돌기 전에도 브라우저 기본 선택 상자로 보이고 동작한다. 그래서 새로고침 때 보기가 펼쳐져 보이지 않는다.
 * 이름·필수·비활성·고른 값은 `<select>`의 속성을 그대로 쓰고, 키보드·폼 제출·change 이벤트도 브라우저가 맡는다.
 *
 * ```html
 * <hkui-select size="s">
 *   <select name="status" aria-label="상태">
 *     <option value="todo">할 일</option>
 *     <option value="doing" selected>진행 중</option>
 *   </select>
 * </hkui-select>
 * ```
 *
 * 폭은 담는 칸을 채운다. 좁히려면 감싸는 칸이나 안쪽 `<select>`에 CSS로 width를 준다.
 *
 * @attr variant - 스타일
 * @attr size - 크기
 * @attr presentation - 표시 방식(auto · popover · sheet)
 */
@customElement("hkui-select")
export class HkuiSelect extends HkuiElement {
  @property({ reflect: true }) variant?: string;
  @property({ reflect: true }) size?: string;
  @property({ reflect: true }) presentation?: string;

  constructor() {
    super();
    this.keepContent = true;
  }

  override connectedCallback() {
    super.connectedCallback();
    // 페이지 전환이나 동적 삽입 직후 첫 스타일 계산 전에 클래스를 붙여 UA 기본 테두리가 잠깐 비치지 않게 한다.
    this.sync();
  }

  /** 안쪽 진짜 선택 상자. */
  get select() {
    return this.querySelector("select");
  }

  /** 고른 값. 안쪽 `<select>`의 value와 같다. */
  get value() {
    return this.select?.value;
  }

  set value(value: string | undefined) {
    if (this.select && value !== undefined) this.select.value = value;
  }

  protected override render() {
    return nothing;
  }

  protected override updated() {
    this.sync();
  }

  private sync() {
    const select = this.select;
    if (!select) return;
    select.classList.add("hkui-select");
    if (this.variant) select.dataset.variant = this.variant;
    else delete select.dataset.variant;
    if (this.size) select.dataset.size = this.size;
    else delete select.dataset.size;
    if (this.presentation) select.dataset.presentation = this.presentation;
    else delete select.dataset.presentation;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "hkui-select": HkuiSelect;
  }
}
