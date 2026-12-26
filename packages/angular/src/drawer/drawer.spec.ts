import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { HkuiDrawer } from "./drawer";

@Component({
  imports: [HkuiDrawer],
  template: `<dialog hkuiDrawer id="filters" placement="start" depth="raised" label="필터">
    내용
  </dialog>`,
})
class Host {}

describe("HkuiDrawer", () => {
  it("원래 dialog를 드로어 패널로 만들고 모달로 연다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    const dialog = element.querySelector("dialog")!;
    expect(dialog.className).toBe("hkui-drawer");
    expect(dialog.dataset["placement"]).toBe("start");
    expect(dialog.dataset["depth"]).toBe("raised");
    expect(dialog.getAttribute("closedby")).toBe("any");
    expect(dialog.getAttribute("aria-label")).toBe("필터");
    dialog.showModal();
    expect(dialog.matches(":modal")).toBe(true);
    dialog.close();
  });
});
