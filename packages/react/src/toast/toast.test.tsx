import "@haekii-studio/ui/styles.css";
import { configureIcons, resetIcons } from "@haekii-studio/ui/core/icons";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { ToastProvider, useToast, type ToastOptions } from "./toast";

function Trigger({ options }: { options: ToastOptions }) {
  const toast = useToast();
  return (
    <button type="button" onClick={() => toast.show(options)}>
      띄우기
    </button>
  );
}

/** 여러 토스트를 한꺼번에 띄우거나, 띄운 토스트를 id로 닫는 버튼. */
function Many({ list }: { list: ToastOptions[] }) {
  const toast = useToast();
  return (
    <>
      <button type="button" onClick={() => list.forEach((options) => toast.show(options))}>
        여럿 띄우기
      </button>
      <button
        type="button"
        onClick={() => toast.dismiss(toast.show({ title: "곧 닫힘", duration: 0 }))}
      >
        띄우고 닫기
      </button>
    </>
  );
}

const items = () => [...document.querySelectorAll<HTMLElement>(".hkui-toaster > .hkui-toast")];
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const show = async (options: ToastOptions) => {
  const screen = await render(
    <ToastProvider>
      <Trigger options={options} />
    </ToastProvider>,
  );
  await screen.getByRole("button", { name: "띄우기" }).click();
  return screen;
};

describe("ToastProvider · useToast", () => {
  it("재질과 입체감을 토스트에 단고, 부분 테마 영역 안에 있으면 알림판도 그 안에 그린다", async () => {
    const screen = await render(
      <div data-hkui-theme="neutral">
        <ToastProvider>
          <Trigger options={{ title: "문서를 저장했습니다", material: "glass", depth: "raised" }} />
        </ToastProvider>
      </div>,
    );
    await screen.getByRole("button", { name: "띄우기" }).click();
    const item = await vi.waitFor(() => document.querySelector<HTMLElement>(".hkui-toast")!);
    expect(item.dataset.material).toBe("glass");
    expect(item.dataset.depth).toBe("raised");
    expect(item.closest("[data-hkui-theme]")).not.toBeNull();
  });

  it("알림판에 제목·설명·닫기를 그리고 접근성 규칙 위반이 없다", async () => {
    await show({ title: "문서를 저장했습니다", description: "방금 고친 내용이 반영되었습니다." });
    const region = document.querySelector<HTMLElement>(".hkui-toaster")!;
    expect(region.getAttribute("aria-label")).toBe("알림");
    const item = await vi.waitFor(() => region.querySelector<HTMLElement>(".hkui-toast")!);
    expect(item.querySelector(".hkui-toast-title")!.textContent).toBe("문서를 저장했습니다");
    expect(item.querySelector(".hkui-toast-description")!.textContent).toBe(
      "방금 고친 내용이 반영되었습니다.",
    );
    await vi.waitFor(() => expect(getComputedStyle(item).opacity).toBe("1"));
    expect((await axe.run(region)).violations).toEqual([]);
    item.querySelector<HTMLButtonElement>(".hkui-toast-close")!.click();
    await vi.waitFor(() => expect(region.querySelector(".hkui-toast")).toBeNull());
  });

  it("실패 토스트는 위험 색을 주고, 동작 버튼은 할 일을 한 뒤 닫는다", async () => {
    const undo = vi.fn();
    await show({
      title: "저장하지 못했습니다",
      color: "danger",
      action: { label: "다시 시도", onClick: undo },
    });
    const item = await vi.waitFor(() => document.querySelector<HTMLElement>(".hkui-toast")!);
    expect(item.dataset.color).toBe("danger");
    const action = item.querySelector<HTMLButtonElement>(".hkui-toast-action")!;
    expect(action.textContent).toBe("다시 시도");
    action.click();
    expect(undo).toHaveBeenCalledOnce();
    await vi.waitFor(() => expect(document.querySelector(".hkui-toast")).toBeNull());
  });

  it("알림판을 처음부터 popover로 띄워 두고, 알림판이 읽으므로 보통 토스트에는 역할을 주지 않는다", async () => {
    await show({ title: "문서를 저장했습니다" });
    const region = document.querySelector<HTMLElement>(".hkui-toaster")!;
    expect(region.matches(":popover-open")).toBe(true);
    expect(region.getAttribute("aria-live")).toBe("polite");
    expect(region.getAttribute("style")).toBeNull();
    const item = await vi.waitFor(() => region.querySelector<HTMLElement>(".hkui-toast")!);
    expect(item.hasAttribute("role")).toBe(false);
    expect(item.hasAttribute("tabindex")).toBe(false);
    expect(item.hasAttribute("data-color")).toBe(false);
    expect(item.dataset.state).toBe("open");
    expect(item.querySelector(".hkui-toast-close")!.getAttribute("aria-label")).toBe("알림 닫기");
  });

  it("여러 토스트는 새것이 아래에 오도록 겹치지 않고 세로로 쌓이고 접근성 규칙 위반이 없다", async () => {
    const screen = await render(
      <ToastProvider>
        <Many
          list={[
            { title: "첫째" },
            { title: "둘째", description: "설명이 있는 토스트입니다." },
            { title: "셋째", color: "danger" },
          ]}
        />
      </ToastProvider>,
    );
    await screen.getByRole("button", { name: "여럿 띄우기" }).click();
    await vi.waitFor(() => expect(items()).toHaveLength(3));
    await Promise.all(document.getAnimations().map((animation) => animation.finished));
    const list = items();
    expect(list.map((item) => item.querySelector(".hkui-toast-title")!.textContent)).toEqual([
      "첫째",
      "둘째",
      "셋째",
    ]);
    const boxes = list.map((item) => item.getBoundingClientRect());
    for (let index = 1; index < boxes.length; index++)
      expect(boxes[index].top).toBeGreaterThanOrEqual(boxes[index - 1].bottom);
    expect(list.every((item) => getComputedStyle(item).position === "static")).toBe(true);
    expect(list[2].getAttribute("role")).toBe("alert");
    expect(
      (await axe.run(document.querySelector<HTMLElement>(".hkui-toaster")!)).violations,
    ).toEqual([]);
  });

  it(
    "알림판에 올려 두는 동안은 기다리고, 치우면 남은 시간 뒤에 닫힌다",
    { timeout: 10_000 },
    async () => {
      await show({ title: "문서를 저장했습니다", duration: 800 });
      const item = await vi.waitFor(() => items()[0]);
      await userEvent.hover(item);
      await vi.waitFor(() => expect(item.hasAttribute("data-paused")).toBe(true));
      await wait(1000);
      expect(item.isConnected).toBe(true);
      await userEvent.unhover(item);
      await vi.waitFor(() => expect(item.hasAttribute("data-paused")).toBe(false));
      await vi.waitFor(() => expect(item.isConnected).toBe(false), { timeout: 3000 });
    },
  );

  it("닫으면 나가는 움직임 동안 닫힌 상태로 두었다가 지운다", async () => {
    const screen = await render(
      <ToastProvider>
        <Many list={[]} />
      </ToastProvider>,
    );
    await screen.getByRole("button", { name: "띄우고 닫기" }).click();
    const item = await vi.waitFor(() => {
      const found = items()[0];
      expect(found?.dataset.state).toBe("closed");
      return found;
    });
    expect(item.isConnected).toBe(true);
    await vi.waitFor(() => expect(item.isConnected).toBe(false), { timeout: 1000 });
  });

  it("색이 있으면 제목 앞에 기본 아이콘을, 중립이면 아이콘 없이 띄우고 닫기 아이콘을 그린다", async () => {
    const screen = await render(
      <ToastProvider>
        <Many
          list={[
            { title: "보냈습니다", color: "success", duration: 0 },
            { title: "참고", duration: 0 },
          ]}
        />
      </ToastProvider>,
    );
    await screen.getByRole("button", { name: "여럿 띄우기" }).click();
    await vi.waitFor(() => expect(items()).toHaveLength(2));
    const [success, neutral] = items();
    const icon = success.querySelector<HTMLElement>(":scope > .hkui-toast-icon")!;
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.querySelector("svg")).not.toBeNull();
    expect(getComputedStyle(success).gridTemplateColumns.split(" ")).toHaveLength(3);
    expect(neutral.querySelector(".hkui-toast-icon")).toBeNull();
    const close = neutral.querySelector<HTMLElement>(".hkui-toast-close")!;
    expect(close.querySelector("svg")).not.toBeNull();
    expect(getComputedStyle(close, "::before").content).toBe("none");
    configureIcons({ close: '<svg class="custom-close" viewBox="0 0 24 24"></svg>' });
    await vi.waitFor(() => expect(close.querySelector("svg.custom-close")).not.toBeNull());
    resetIcons();
  });

  it("icon에 요소·SVG 문자열을 주면 그것을, false면 아이콘 없이 띄운다", async () => {
    const screen = await render(
      <ToastProvider>
        <Many
          list={[
            { title: "요소", icon: <svg className="node-icon" />, duration: 0 },
            { title: "문자열", icon: '<svg class="string-icon"></svg>', duration: 0 },
            { title: "없음", color: "danger", icon: false, duration: 0 },
          ]}
        />
      </ToastProvider>,
    );
    await screen.getByRole("button", { name: "여럿 띄우기" }).click();
    await vi.waitFor(() => expect(items()).toHaveLength(3));
    const [node, text, none] = items();
    expect(node.querySelector(".hkui-toast-icon svg.node-icon")).not.toBeNull();
    expect(text.querySelector(".hkui-toast-icon svg.string-icon")).not.toBeNull();
    expect(none.querySelector(".hkui-toast-icon")).toBeNull();
  });

  it("공백 없는 긴 경로·URL 설명도 토스트 박스 밖으로 넘치지 않고 접근성 위반이 없다", async () => {
    const longPath =
      "Failed to start Antigravity: C:\\Users\\example\\AppData\\Roaming\\@cowork\\desktop\\providers\\antigravity\\ac0a3dfd6dddb209\\app-data";
    await show({
      title: "로컬 프로바이더 실행 오류",
      description: longPath,
      color: "danger",
      duration: 0,
    });
    const region = document.querySelector<HTMLElement>(".hkui-toaster")!;
    const item = await vi.waitFor(() => region.querySelector<HTMLElement>(".hkui-toast")!);
    const description = item.querySelector<HTMLElement>(".hkui-toast-description")!;
    await vi.waitFor(() => expect(getComputedStyle(item).opacity).toBe("1"));
    expect(item.scrollWidth).toBeLessThanOrEqual(item.clientWidth + 1);
    expect(description.getBoundingClientRect().right).toBeLessThanOrEqual(
      item.getBoundingClientRect().right + 1,
    );
    expect((await axe.run(region)).violations).toEqual([]);
  });
});
