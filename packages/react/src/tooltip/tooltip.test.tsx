import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Button } from "../button/button";
import { Tooltip } from "./tooltip";

describe("Tooltip", () => {
  it("감싼 버튼에 초점이 가면 tooltip을 띄우고 Esc로 닫는다", async () => {
    const screen = await render(
      <Tooltip content="이름 바꾸기" depth="raised">
        <Button aria-label="이름 바꾸기">✎</Button>
      </Tooltip>,
    );
    const button = screen.getByRole("button", { name: "이름 바꾸기" });
    await userEvent.tab();
    expect(document.activeElement).toBe(button.element());
    const tip = screen.getByRole("tooltip");
    await expect.element(tip).toBeVisible();
    expect(tip.element().className).toBe("hkui-tooltip");
    expect((tip.element() as HTMLElement).dataset.depth).toBe("raised");
    expect(tip.element().textContent).toBe("이름 바꾸기");
    expect(button.element().getAttribute("aria-describedby")).toBe(tip.element().id);
    expect((await axe.run(tip.element())).violations).toEqual([]);
    await userEvent.keyboard("{Escape}");
    await expect.element(tip).not.toBeInTheDocument();
  });

  it("부분 영역 테마 안에 있으면 면을 그 영역 안에 그린다", async () => {
    const screen = await render(
      <div data-hkui-theme="neutral" data-testid="area">
        <Tooltip content="이름 바꾸기">
          <Button aria-label="이름 바꾸기">✎</Button>
        </Tooltip>
      </div>,
    );
    await userEvent.tab();
    const tip = screen.getByRole("tooltip");
    await expect.element(tip).toBeVisible();
    expect(screen.getByTestId("area").element().contains(tip.element())).toBe(true);
  });
});
