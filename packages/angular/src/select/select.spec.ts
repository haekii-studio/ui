import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { HkuiSelect } from "./select";

@Component({
  imports: [HkuiSelect],
  template: `<select
    hkuiSelect
    size="s"
    variant="filled"
    material="frost"
    depth="raised"
    presentation="sheet"
    aria-label="상태"
  >
    <option value="todo">할 일</option>
  </select>`,
})
class Host {}

describe("HkuiSelect", () => {
  it("원래 select에 디자인 시스템 클래스와 data 속성을 단다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const select = (fixture.nativeElement as HTMLElement).querySelector("select")!;
    expect(select.className).toBe("hkui-select");
    expect(select.dataset["size"]).toBe("s");
    expect(select.dataset["variant"]).toBe("filled");
    expect(select.dataset["material"]).toBe("frost");
    expect(select.dataset["depth"]).toBe("raised");
    expect(select.dataset["presentation"]).toBe("sheet");
    if (typeof CSS !== "undefined" && CSS.supports("appearance", "base-select")) {
      expect(select.querySelector(":scope > button > selectedcontent")).not.toBeNull();
    }
  });

  it("invalid·warning·valid 속성을 DOM에 반영한다", async () => {
    @Component({
      imports: [HkuiSelect],
      template: `
        <select hkuiSelect invalid aria-label="오류 선택">
          <option value="a">옵션 A</option>
        </select>
        <select hkuiSelect warning aria-label="경고 선택">
          <option value="a">옵션 A</option>
        </select>
        <select hkuiSelect valid aria-label="성공 선택">
          <option value="a">옵션 A</option>
        </select>
      `,
    })
    class StateHost {}
    const fixture = TestBed.createComponent(StateHost);
    await fixture.whenStable();
    const [err, warn, ok] = [...(fixture.nativeElement as HTMLElement).querySelectorAll("select")];
    expect(err.getAttribute("aria-invalid")).toBe("true");
    expect(warn.hasAttribute("data-warning")).toBe(true);
    expect(ok.hasAttribute("data-valid")).toBe(true);
  });
});
