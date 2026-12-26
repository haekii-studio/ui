import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { HkuiChatMessage } from "./chat-message";

@Component({
  imports: [HkuiChatMessage],
  template: `
    <article hkuiChatMessage sender="user" size="s" grouped>
      <p>질문입니다.</p>
    </article>
    <article hkuiChatMessage sender="assistant" variant="bubble" depth="raised">
      <div slot="header">로그</div>
      <p>답변입니다.</p>
    </article>
  `,
})
class Host {}

describe("HkuiChatMessage", () => {
  it("원래 article을 채팅 메시지 마크업으로 만든다", async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const articles = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
      "article.hkui-chat-message",
    );
    expect(articles).toHaveLength(2);
    expect(articles[0].dataset["sender"]).toBe("user");
    expect(articles[0].hasAttribute("data-grouped")).toBe(true);
    expect(articles[1].dataset["variant"]).toBe("bubble");
    expect(articles[1].dataset["depth"]).toBe("raised");
    expect(articles[1].querySelector(".hkui-chat-message-body p")!.textContent).toBe("답변입니다.");
  });
});
