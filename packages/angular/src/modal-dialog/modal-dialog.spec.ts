import { Component, signal, ViewEncapsulation } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { HkuiAlertDialog } from "../alert-dialog/alert-dialog";
import { HkuiModalDialog } from "./modal-dialog";

@Component({
  imports: [HkuiModalDialog, HkuiAlertDialog],
  encapsulation: ViewEncapsulation.None,
  styles: `
    @import "@haekii-studio/ui-angular/styles.css";
  `,
  template: `
    <dialog hkuiModalDialog id="rename" size="s" placement="top" depth="raised" label="이름 바꾸기">
      <div [style.height.px]="expanded() ? 220 : 60">내용</div>
      <div style="width: 100%;">전체 폭 요소</div>
      <div style="display: flex;">
        <span
          style="flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"
          >긴한글설명과식별자가줄바꿈없이이어지는실제데이터시드테스트긴한글설명과식별자가줄바꿈없이이어지는실제데이터시드테스트</span
        >
      </div>
    </dialog>
    <dialog
      hkuiAlertDialog
      id="delete"
      depth="raised"
      label="프로젝트 삭제"
      describedBy="delete-body"
    >
      <p id="delete-body">삭제한 프로젝트는 되돌릴 수 없습니다.</p>
    </dialog>
  `,
})
class Host {
  readonly expanded = signal(false);
}

describe("HkuiModalDialog · HkuiAlertDialog", () => {
  it("원래 dialog를 창으로 만들고 모달로 연다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    const [modal, alert] = element.querySelectorAll("dialog");
    expect(modal.className).toBe("hkui-modal-dialog");
    expect(modal.dataset["size"]).toBe("s");
    expect(modal.dataset["placement"]).toBe("top");
    expect(modal.dataset["depth"]).toBe("raised");
    expect(modal.getAttribute("closedby")).toBe("any");
    expect(alert.className).toBe("hkui-alert-dialog");
    expect(alert.dataset["depth"]).toBe("raised");
    expect(alert.getAttribute("role")).toBe("alertdialog");
    expect(alert.getAttribute("closedby")).toBe("closerequest");
    expect(alert.getAttribute("aria-describedby")).toBe("delete-body");
    modal.showModal();
    expect(modal.matches(":modal")).toBe(true);
    expect(getComputedStyle(modal, "::backdrop").backdropFilter).toBe("blur(4px)");
    expect(modal.scrollWidth).toBeLessThanOrEqual(modal.clientWidth);
    fixture.componentInstance.expanded.set(true);
    await fixture.whenStable();
    modal.close();
    alert.showModal();
    expect(getComputedStyle(alert, "::backdrop").backdropFilter).toBe("blur(4px)");
    alert.close();
    element.remove();
  });
});
