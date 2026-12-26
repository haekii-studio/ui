import "@haekii-studio/ui/styles.css";
import { describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { Drawer } from "./drawer";

describe("Drawer", () => {
  it("모달 dialog로 열리고 Esc로 닫힌다", async () => {
    const { container } = await render(
      <Drawer id="filters" placement="start" depth="raised" label="필터">
        <button type="button">적용</button>
      </Drawer>,
    );
    const dialog = container.querySelector("dialog")!;
    expect(dialog.className).toBe("hkui-drawer");
    expect(dialog.dataset.placement).toBe("start");
    expect(dialog.dataset.depth).toBe("raised");
    expect(dialog.getAttribute("closedby")).toBe("any");
    dialog.showModal();
    expect(dialog.open).toBe(true);
    expect(dialog.matches(":modal")).toBe(true);
    await userEvent.keyboard("{Escape}");
    expect(dialog.open).toBe(false);
  });
});
