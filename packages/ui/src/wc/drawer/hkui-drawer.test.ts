import { afterEach, describe, expect, it } from "vitest";
import "../cdn";
import { axeViolations, mount } from "../shared/test-utils";
import type { HkuiDrawer } from "./hkui-drawer";

afterEach(() => {
  document.body.replaceChildren();
});

const MARKUP = `<hkui-button command="show-modal" commandfor="filters">필터</hkui-button>
<hkui-drawer id="filters" placement="start" label="작업 필터">
  <p>내용</p>
  <hkui-button command="close" commandfor="filters">닫기</hkui-button>
</hkui-drawer>`;

describe("hkui-drawer", () => {
  it("id를 안쪽 모달 dialog로 옮기고 내용을 그 안에 둔다", async () => {
    const hosts = await mount(MARKUP);
    const host = hosts.find((el) => el.localName === "hkui-drawer") as HkuiDrawer;
    const dialog = host.dialog!;
    expect(host.id).toBe("");
    expect(dialog.id).toBe("filters");
    expect(dialog.className).toBe("hkui-drawer");
    expect(dialog.dataset.placement).toBe("start");
    expect(dialog.getAttribute("aria-label")).toBe("작업 필터");
    expect(dialog.querySelector("p")!.textContent).toBe("내용");
  });

  it("버튼 command로 모달로 열리고 닫기 버튼으로 닫힌다", async () => {
    await mount(MARKUP);
    const dialog = document.getElementById("filters") as HTMLDialogElement;
    const [open, close] = document.querySelectorAll<HTMLButtonElement>("hkui-button button");
    open.click();
    expect(dialog.open).toBe(true);
    expect(dialog.matches(":modal")).toBe(true);
    close.click();
    expect(dialog.open).toBe(false);
  });

  it("가림막(바깥 영역)을 누르면 닫힌다", async () => {
    const hosts = await mount(MARKUP);
    const host = hosts.find((el) => el.localName === "hkui-drawer") as HkuiDrawer;
    const dialog = host.dialog!;
    host.show();
    await Promise.all(dialog.getAnimations().map((animation) => animation.finished));
    const outsideX = dialog.getBoundingClientRect().right + 20;
    dialog.dispatchEvent(
      new PointerEvent("pointerdown", { clientX: outsideX, clientY: 10, pointerType: "mouse" }),
    );
    dialog.dispatchEvent(new MouseEvent("click", { clientX: outsideX, clientY: 10 }));
    expect(dialog.open).toBe(false);
  });

  it("열린 상태에서 접근성 규칙 위반이 없다", async () => {
    const hosts = await mount(MARKUP);
    (hosts.find((el) => el.localName === "hkui-drawer") as HkuiDrawer).show();
    expect(await axeViolations()).toEqual([]);
  });
});
