import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import axe from "axe-core";
import { HkuiSegmentedControl } from "./segmented-control";

@Component({
  imports: [HkuiSegmentedControl],
  template: `<hkui-segmented-control
    label="보기"
    size="s"
    fit="content"
    depth="raised"
    [options]="options"
    [(value)]="value"
  />`,
})
class Host {
  readonly options = [
    { value: "list", label: "목록", icon: '<svg viewBox="0 0 16 16"></svg>' },
    { value: "card", label: "카드" },
    { value: "table", label: "표", disabled: true },
  ];
  readonly value = signal<string | undefined>(undefined);
}

describe("HkuiSegmentedControl", () => {
  it("라디오 묶음을 그리고, 고르면 값이 바뀐다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const group = element.querySelector<HTMLElement>(".hkui-segmented-control")!;
    expect(group.getAttribute("role")).toBe("radiogroup");
    expect(group.dataset["size"]).toBe("s");
    expect(group.dataset["fit"]).toBe("content");
    expect(group.dataset["depth"]).toBe("raised");
    const radios = [...element.querySelectorAll<HTMLInputElement>("input")];
    expect(radios.map((radio) => radio.checked)).toEqual([true, false, false]);
    expect(radios[2].disabled).toBe(true);
    const icon = element.querySelector<HTMLElement>(".hkui-segmented-control-icon");
    expect(icon).not.toBeNull();
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
    expect(icon?.querySelector("svg")).not.toBeNull();
    radios[1].click();
    await fixture.whenStable();
    expect(fixture.componentInstance.value()).toBe("card");
    expect((await axe.run(element)).violations).toEqual([]);
  });
});
