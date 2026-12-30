import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { HkuiChatComposer } from "./chat-composer";

@Component({
  imports: [HkuiChatComposer],
  template: `
    <div
      hkuiChatComposer
      [(value)]="text"
      [streaming]="streaming()"
      material="frost"
      depth="raised"
      (submitted)="submitted.set($event)"
      (stopped)="stopped.set(true)"
    ></div>
  `,
})
class Host {
  readonly text = signal("요약해 줘");
  readonly streaming = signal(false);
  readonly submitted = signal("");
  readonly stopped = signal(false);
}

describe("HkuiChatComposer", () => {
  it("Enter로 submitted 이벤트를 내고 streaming 상태에서 stopped 이벤트를 낸다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const composer = host.querySelector<HTMLElement>(".hkui-chat-composer")!;
    expect(composer.dataset["material"]).toBe("frost");
    expect(composer.dataset["depth"]).toBe("raised");
    const textarea = host.querySelector<HTMLTextAreaElement>(".hkui-chat-composer-input")!;
    textarea.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(fixture.componentInstance.submitted()).toBe("요약해 줘");

    fixture.componentInstance.streaming.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    host.querySelector<HTMLButtonElement>(".hkui-chat-composer-submit")!.click();
    expect(fixture.componentInstance.stopped()).toBe(true);
  });

  it("기본 placeholder는 명사구이고 invalid·required 상태를 반영한다", async () => {
    @Component({
      imports: [HkuiChatComposer],
      template: `<div hkuiChatComposer invalid required></div>`,
    })
    class StateHost {}
    const fixture = TestBed.createComponent(StateHost);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const composer = host.querySelector<HTMLElement>(".hkui-chat-composer")!;
    const textarea = host.querySelector<HTMLTextAreaElement>(".hkui-chat-composer-input")!;
    expect(textarea.placeholder).toBe("질문이나 작업 요청");
    expect(composer.hasAttribute("data-invalid")).toBe(true);
    expect(composer.hasAttribute("data-required")).toBe(true);
    expect(textarea.getAttribute("aria-invalid")).toBe("true");
    expect(textarea.required).toBe(true);
  });
});
