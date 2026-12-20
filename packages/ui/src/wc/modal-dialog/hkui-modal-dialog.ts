import { attachDialogDismiss } from "../../core/utils/overlay-dismiss";
import { html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { HkuiElement } from "../shared/hkui-element";

/**
 * `<hkui-modal-dialog>` · 모달 다이얼로그. 안에 진짜 모달 `<dialog class="hkui-modal-dialog">`를 그리고 쓰는 쪽 내용을 옮긴다.
 * 초점 가두기·뒤 화면 비활성·Esc 닫기는 브라우저 dialog가 맡고, 가림막 누르기 닫기는 공용 폴백으로 모든 브라우저에서 같게 동작한다.
 *
 * command·commandfor는 dialog의 id를 가리켜야 하므로, 태그의 id는 안쪽 dialog로 옮긴다.
 *
 * ```html
 * <hkui-button command="show-modal" commandfor="rename">이름 바꾸기</hkui-button>
 * <hkui-modal-dialog id="rename" label="이름 바꾸기">…</hkui-modal-dialog>
 * ```
 *
 * @attr size - 창 폭
 * @attr placement - 창의 세로 위치
 * @attr material - 면의 재질
 * @attr label - 창 이름(aria-label)
 * @fires close - 창이 닫힐 때(Esc·가림막·닫기 버튼·close() 모두)
 */
@customElement("hkui-modal-dialog")
export class HkuiModalDialog extends HkuiElement {
  @property({ reflect: true }) size?: string;
  @property({ reflect: true }) placement?: string;
  @property({ reflect: true }) material?: string;
  @property() label?: string;

  private dialogId?: string;
  private detach?: () => void;

  override connectedCallback() {
    if (!this.hasUpdated && this.id) {
      this.dialogId = this.id;
      this.removeAttribute("id");
    }
    super.connectedCallback();
    if (this.hasUpdated) this.attach();
  }

  /** 안쪽 dialog. 스크립트로 열고 닫을 때 쓴다. */
  get dialog() {
    return this.querySelector("dialog");
  }

  show() {
    this.dialog?.showModal();
  }

  close() {
    this.dialog?.close();
  }

  protected override render() {
    return html`<dialog
      class="hkui-modal-dialog"
      id=${this.dialogId ?? nothing}
      data-size=${this.size ?? nothing}
      data-placement=${this.placement ?? nothing}
      data-material=${this.material ?? nothing}
      closedby="any"
      aria-label=${this.label ?? nothing}
    ></dialog>`;
  }

  protected override firstUpdated() {
    this.dialog?.append(...this.content);
    // dialog의 close는 위로 올라오지 않으므로, 태그에서 다시 알려 쓰는 쪽이 태그에 귀를 대면 되게 한다.
    this.dialog?.addEventListener("close", () => this.dispatchEvent(new Event("close")));
    this.attach();
  }

  private attach() {
    this.detach?.();
    const dialog = this.dialog;
    if (dialog) this.detach = attachDialogDismiss(dialog);
  }

  override disconnectedCallback() {
    this.detach?.();
    this.detach = undefined;
    super.disconnectedCallback();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "hkui-modal-dialog": HkuiModalDialog;
  }
}
