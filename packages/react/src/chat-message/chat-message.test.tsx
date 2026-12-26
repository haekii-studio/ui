import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { ChatMessage } from "./chat-message";

describe("ChatMessage", () => {
  it("디자인 시스템 마크업을 그리고 접근성 규칙 위반이 없다", async () => {
    const { container } = await render(
      <main>
        <ChatMessage
          sender="user"
          size="s"
          depth="raised"
          grouped
          actions={<button type="button">복사</button>}
        >
          <p>오늘 배포 일정을 알려 줘.</p>
        </ChatMessage>
        <ChatMessage
          sender="assistant"
          variant="bubble"
          header={<span>도구 실행 완료</span>}
          footer={<span>14:12</span>}
        >
          <p>오후 3시에 예정되어 있습니다.</p>
        </ChatMessage>
      </main>,
    );
    const items = container.querySelectorAll<HTMLElement>(".hkui-chat-message");
    expect(items).toHaveLength(2);
    expect(items[0].dataset.sender).toBe("user");
    expect(items[0].dataset.depth).toBe("raised");
    expect(items[0].hasAttribute("data-grouped")).toBe(true);
    expect(items[1].dataset.variant).toBe("bubble");
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
