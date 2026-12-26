import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it } from "vitest";
import { render } from "vitest-browser-react";
import { Select } from "./select";

describe("Select", () => {
  it("브라우저 기본 select에 디자인 시스템 클래스와 data 속성을 단다", async () => {
    const { container } = await render(
      <Select
        size="s"
        variant="filled"
        material="frost"
        depth="raised"
        name="status"
        aria-label="상태"
        defaultValue="doing"
      >
        <option value="todo">할 일</option>
        <option value="doing">진행 중</option>
      </Select>,
    );
    const select = container.querySelector("select")!;
    expect(select.className).toBe("hkui-select");
    expect(select.dataset.size).toBe("s");
    expect(select.dataset.variant).toBe("filled");
    expect(select.dataset.material).toBe("frost");
    expect(select.dataset.depth).toBe("raised");
    expect(select.value).toBe("doing");
    expect((await axe.run(container)).violations).toEqual([]);
  });

  it("plain 스타일과 presentation 속성을 data 속성으로 단다", async () => {
    const { container } = await render(
      <Select variant="plain" presentation="sheet" aria-label="분류" defaultValue="todo">
        <option value="todo">할 일</option>
      </Select>,
    );
    const select = container.querySelector("select")!;
    expect(select.dataset.variant).toBe("plain");
    expect(select.dataset.presentation).toBe("sheet");
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
