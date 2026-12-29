import { Component, ViewEncapsulation } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { HkuiBottomSheet } from "./bottom-sheet";

@Component({
  imports: [HkuiBottomSheet],
  encapsulation: ViewEncapsulation.None,
  styles: `
    @import "@haekii-studio/ui-angular/styles.css";
  `,
  template: `
    <dialog hkuiBottomSheet id="share" material="frost" depth="raised" label="공유 방법">
      내용
    </dialog>
    <dialog hkuiBottomSheet id="options" nonModal label="옵션">내용</dialog>
    <dialog hkuiBottomSheet id="outside" backdrop="transparent" label="바깥">내용</dialog>
  `,
})
class Host {}

describe("HkuiBottomSheet", () => {
  it("원래 dialog를 바텀 시트로 만들고 모달로 연다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    const dialog = element.querySelector<HTMLDialogElement>("#share")!;
    expect(dialog.className).toBe("hkui-bottom-sheet");
    expect(dialog.hasAttribute("data-size")).toBe(false);
    expect(dialog.dataset["material"]).toBe("frost");
    expect(dialog.dataset["depth"]).toBe("raised");
    expect(dialog.getAttribute("closedby")).toBe("any");
    expect(dialog.getAttribute("aria-label")).toBe("공유 방법");
    dialog.showModal();
    expect(dialog.matches(":modal")).toBe(true);
    expect(getComputedStyle(dialog, "::backdrop").backdropFilter).toBe("none");
    dialog.close();
    element.remove();
  });

  it("비모달은 백드롭으로 닫히지 않고 Esc로 닫힌다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    const dialog = element.querySelector<HTMLDialogElement>("#options")!;
    expect(dialog.getAttribute("closedby")).toBe("none");
    dialog.show();
    expect(dialog.matches(":modal")).toBe(false);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(dialog.open).toBe(false);
    element.remove();
  });

  it("바깥(막)을 눌러 모달 시트를 닫고 내용은 본문 영역에 투영한다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    const dialog = element.querySelector<HTMLDialogElement>("#outside")!;
    expect(dialog.dataset["backdrop"]).toBe("transparent");
    expect(dialog.querySelector(":scope > .hkui-bottom-sheet-body")?.textContent).toBe("내용");
    dialog.showModal();
    const point = { bubbles: true, clientX: 1, clientY: 1 };
    dialog.dispatchEvent(new PointerEvent("pointerdown", point));
    dialog.dispatchEvent(new MouseEvent("click", point));
    expect(dialog.open).toBe(false);
    element.remove();
  });
});
