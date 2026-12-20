import { afterEach, describe, expect, it } from "vitest";
import "../cdn";
import { axeViolations, mount } from "../shared/test-utils";
import type { HkuiModalDialog } from "./hkui-modal-dialog";

afterEach(() => {
  document.body.replaceChildren();
});

const MARKUP = `<hkui-button command="show-modal" commandfor="rename">이름 바꾸기</hkui-button>
<hkui-modal-dialog id="rename" size="s" label="이름 바꾸기">
  <h2>이름 바꾸기</h2>
  <p>새 이름을 적어 주세요.</p>
  <footer><hkui-button command="close" commandfor="rename">취소</hkui-button></footer>
</hkui-modal-dialog>`;

const find = (hosts: Element[]) =>
  hosts.find((el) => el.localName === "hkui-modal-dialog") as HkuiModalDialog;

describe("hkui-modal-dialog", () => {
  it("id를 안쪽 모달 dialog로 옮기고 내용을 그 안에 둔다", async () => {
    const host = find(await mount(MARKUP));
    const dialog = host.dialog!;
    expect(host.id).toBe("");
    expect(dialog.id).toBe("rename");
    expect(dialog.className).toBe("hkui-modal-dialog");
    expect(dialog.dataset.size).toBe("s");
    expect(dialog.getAttribute("closedby")).toBe("any");
    expect(dialog.getAttribute("aria-label")).toBe("이름 바꾸기");
    expect(dialog.querySelector("h2")!.textContent).toBe("이름 바꾸기");
  });

  it("버튼 command로 모달로 열리고 취소 버튼으로 닫힌다", async () => {
    await mount(MARKUP);
    const dialog = document.getElementById("rename") as HTMLDialogElement;
    const [open, close] = document.querySelectorAll<HTMLButtonElement>("hkui-button button");
    open.click();
    expect(dialog.matches(":modal")).toBe(true);
    close.click();
    expect(dialog.open).toBe(false);
  });

  it("어떻게 닫히든 태그에서 close 이벤트를 알린다", async () => {
    const host = find(await mount(MARKUP));
    let closed = 0;
    host.addEventListener("close", () => closed++);
    host.show();
    host.dialog!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    host.close();
    await new Promise((resolve) => setTimeout(resolve));
    expect(closed).toBe(1);
  });

  it("xl은 좁은 화면에서 화면 전체를 채운다", async () => {
    const host = find(await mount(MARKUP));
    host.setAttribute("size", "xl");
    await host.updateComplete;
    host.show();
    const dialog = host.dialog!;
    const narrow = matchMedia("(width < 40rem)").matches;
    // 열 때 살짝 커지는 움직임(scale)에 휘둘리지 않도록 변형을 빼고 잰 폭(offsetWidth)을 본다.
    if (narrow) expect(dialog.offsetWidth).toBe(document.documentElement.clientWidth);
    else expect(dialog.offsetWidth).toBeLessThan(document.documentElement.clientWidth);
  });

  it("placement=top이면 위쪽 여백에 고정되고 내용이 늘어나도 상단이 흔들리지 않는다", async () => {
    const host = find(await mount(MARKUP));
    host.setAttribute("placement", "top");
    await host.updateComplete;
    host.show();
    const dialog = host.dialog!;
    expect(dialog.dataset.placement).toBe("top");
    await Promise.all(dialog.getAnimations().map((animation) => animation.finished));
    const topBefore = dialog.getBoundingClientRect().top;
    const filler = document.createElement("div");
    filler.style.height = "160px";
    dialog.append(filler);
    expect(Math.abs(dialog.getBoundingClientRect().top - topBefore)).toBeLessThan(1);
    host.close();
  });

  it("가림막(바깥 영역)을 누르면 닫히고, 열려 있는 동안 문서 스크롤이 잠긴다", async () => {
    const host = find(await mount(MARKUP));
    const dialog = host.dialog!;
    host.show();
    expect(getComputedStyle(document.documentElement).overflow).toBe("hidden");
    dialog.dispatchEvent(
      new PointerEvent("pointerdown", { clientX: 0, clientY: 0, pointerType: "mouse" }),
    );
    dialog.dispatchEvent(new MouseEvent("click", { clientX: 0, clientY: 0 }));
    expect(dialog.open).toBe(false);
    expect(getComputedStyle(document.documentElement).overflow).not.toBe("hidden");
  });

  it("열린 상태에서 접근성 규칙 위반이 없다", async () => {
    const host = find(await mount(MARKUP));
    host.show();
    await Promise.all(host.dialog!.getAnimations().map((animation) => animation.finished));
    expect(await axeViolations()).toEqual([]);
  });
});
