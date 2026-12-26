import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import axe from "axe-core";
import { userEvent } from "vitest/browser";
import { configureIcons, resetIcons } from "@haekii-studio/ui/core/icons";
import { HkuiToaster, HkuiToastService } from "./toast";

@Component({
  imports: [HkuiToaster],
  template: `<button type="button" class="outside">바깥</button><hkui-toaster />`,
})
class Host {}

const setup = async () => {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  await fixture.whenStable();
  // 알림판은 앱 전체가 함께 쓰는 서비스의 저장소를 읽으므로, 앞 테스트가 남긴 토스트를 지운다.
  const service = TestBed.inject(HkuiToastService);
  service.store.remove();
  return {
    fixture,
    service,
    region: document.querySelector<HTMLElement>(".hkui-toaster")!,
  };
};

const items = () => [...document.querySelectorAll<HTMLElement>(".hkui-toaster > .hkui-toast")];
/** 알림판의 첫 토스트. 아직 그려지지 않았으면 던져 vi.waitFor가 다시 보게 한다. */
const firstItem = () => {
  const item = items()[0];
  if (!item) throw new Error("토스트가 아직 없습니다");
  return item;
};
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

describe("HkuiToaster · HkuiToastService", () => {
  afterEach(() => document.body.replaceChildren());

  it("알림판을 처음부터 popover로 띄워 두고, 알림판이 읽으므로 보통 토스트에는 역할을 주지 않는다", async () => {
    const { service, region } = await setup();
    expect(region.matches(":popover-open")).toBe(true);
    expect(region.getAttribute("aria-live")).toBe("polite");
    expect(region.getAttribute("aria-label")).toBe("알림");
    expect(region.getAttribute("style")).toBeNull();
    service.show({ title: "문서를 저장했습니다", description: "방금 고친 내용이 반영되었습니다." });
    const item = await vi.waitFor(firstItem);
    expect(item.querySelector(".hkui-toast-title")!.textContent).toBe("문서를 저장했습니다");
    expect(item.querySelector(".hkui-toast-description")!.textContent?.trim()).toBe(
      "방금 고친 내용이 반영되었습니다.",
    );
    await vi.waitFor(() => expect(item.dataset["state"]).toBe("open"));
    expect(item.hasAttribute("role")).toBe(false);
    expect(item.hasAttribute("tabindex")).toBe(false);
    // zag가 높이를 잴 때 남기는 빈 style 말고는 겹쳐 쌓는 좌표를 두지 않는다.
    expect(item.getAttribute("style") ?? "").toBe("");
    expect(item.hasAttribute("data-color")).toBe(false);
    expect(item.querySelector(".hkui-toast-close")!.getAttribute("aria-label")).toBe("알림 닫기");
    await vi.waitFor(() => expect(getComputedStyle(item).opacity).toBe("1"));
    expect((await axe.run(region)).violations).toEqual([]);
  });

  it("실패 토스트는 위험 색과 alert 역할을 주고, 재질을 data 속성으로 단다", async () => {
    const { service } = await setup();
    service.show({
      title: "저장하지 못했습니다",
      color: "danger",
      material: "glass",
      depth: "raised",
    });
    const item = await vi.waitFor(firstItem);
    expect(item.dataset["color"]).toBe("danger");
    expect(item.dataset["material"]).toBe("glass");
    expect(item.dataset["depth"]).toBe("raised");
    expect(item.getAttribute("role")).toBe("alert");
  });

  it("닫으면 나가는 움직임 동안 닫힌 상태로 두었다가 잠시 뒤에 지운다", async () => {
    const { service } = await setup();
    const id = service.show({ title: "곧 닫힘", duration: 0 });
    const item = await vi.waitFor(firstItem);
    service.dismiss(id);
    await vi.waitFor(() => expect(item.dataset["state"]).toBe("closed"));
    expect(item.isConnected).toBe(true);
    await vi.waitFor(() => expect(item.isConnected).toBe(false), { timeout: 1000 });
    expect(service.toasts()).toEqual([]);
  });

  it("닫기 버튼을 누르면 닫힌다", async () => {
    const { service } = await setup();
    service.show({ title: "문서를 저장했습니다" });
    const item = await vi.waitFor(firstItem);
    await vi.waitFor(() => expect(item.dataset["state"]).toBe("open"));
    item.querySelector<HTMLButtonElement>(".hkui-toast-close")!.click();
    await vi.waitFor(() => expect(item.isConnected).toBe(false), { timeout: 1000 });
  });

  it("동작 버튼을 누르면 할 일을 하고 닫힌다", async () => {
    const { service } = await setup();
    const undo = vi.fn();
    service.show({ title: "문서를 삭제했습니다", action: { label: "되돌리기", onClick: undo } });
    const action = await vi.waitFor(() => {
      const found = document.querySelector<HTMLButtonElement>(".hkui-toast-action");
      if (!found) throw new Error("동작 버튼이 아직 없습니다");
      return found;
    });
    expect(action.textContent?.trim()).toBe("되돌리기");
    action.click();
    expect(undo).toHaveBeenCalledOnce();
    await vi.waitFor(() => expect(items()).toHaveLength(0), { timeout: 1000 });
  });

  it("여러 토스트는 새것이 아래에 오도록 겹치지 않고 세로로 쌓이고 접근성 규칙 위반이 없다", async () => {
    const { service, region } = await setup();
    service.show({ title: "첫째" });
    service.show({ title: "둘째", description: "설명이 있는 토스트입니다." });
    service.show({ title: "셋째", color: "danger" });
    await vi.waitFor(() => expect(items()).toHaveLength(3));
    await Promise.all(document.getAnimations().map((animation) => animation.finished));
    const list = items();
    expect(list.map((item) => item.querySelector(".hkui-toast-title")!.textContent)).toEqual([
      "첫째",
      "둘째",
      "셋째",
    ]);
    const boxes = list.map((item) => item.getBoundingClientRect());
    // 소수점 좌표는 브라우저가 1/64px 단위로 잡아 float로 돌려주므로 아주 작은 오차를 허용한다.
    for (let index = 1; index < boxes.length; index++)
      expect(boxes[index].top).toBeGreaterThanOrEqual(boxes[index - 1].bottom - 0.01);
    expect(list.every((item) => getComputedStyle(item).position === "static")).toBe(true);
    expect(list[2].getAttribute("role")).toBe("alert");
    expect((await axe.run(region)).violations).toEqual([]);
  });

  it(
    "알림판에 올려 두는 동안은 기다리고, 치우면 남은 시간 뒤에 닫힌다",
    { timeout: 10_000 },
    async () => {
      const { service } = await setup();
      service.show({ title: "문서를 저장했습니다", duration: 800 });
      const item = await vi.waitFor(firstItem);
      // 알림판은 토스트가 더해진 프레임의 마우스 이벤트를 무시하므로, 토스트가 열리고 프레임이 지난 뒤 올린다.
      await vi.waitFor(() => expect(item.dataset["state"]).toBe("open"));
      await nextFrame();
      await nextFrame();
      await userEvent.hover(item);
      await vi.waitFor(() => expect(item.hasAttribute("data-paused")).toBe(true));
      await wait(1000);
      expect(item.isConnected).toBe(true);
      // 이 테스트에는 디자인 시스템 CSS가 없어 알림판이 화면 가운데 뜬다. 가운데(body)가 아닌 바깥 요소로 옮긴다.
      await userEvent.hover(document.querySelector<HTMLElement>(".outside")!);
      await vi.waitFor(() => expect(item.hasAttribute("data-paused")).toBe(false));
      await vi.waitFor(() => expect(item.isConnected).toBe(false), { timeout: 3000 });
    },
  );

  it("서비스로 멈추고 다시 세게 할 수 있다", { timeout: 10_000 }, async () => {
    const { service } = await setup();
    const id = service.show({ title: "문서를 저장했습니다", duration: 300 });
    const item = await vi.waitFor(firstItem);
    service.pause(id);
    await vi.waitFor(() => expect(item.hasAttribute("data-paused")).toBe(true));
    await wait(600);
    expect(item.isConnected).toBe(true);
    service.resume(id);
    await vi.waitFor(() => expect(item.isConnected).toBe(false), { timeout: 3000 });
  });

  it("색이 있으면 제목 앞에 기본 아이콘을, 중립·false면 아이콘 없이 띄우고 SVG 문자열 아이콘도 받는다", async () => {
    const { service, fixture } = await setup();
    service.show({ title: "보냈습니다", color: "success", duration: 0 });
    service.show({ title: "참고", duration: 0 });
    service.show({ title: "실패", color: "danger", icon: false, duration: 0 });
    service.show({
      title: "올림",
      icon: '<svg class="mine" viewBox="0 0 24 24"></svg>',
      duration: 0,
    });
    await vi.waitFor(() => expect(items()).toHaveLength(4));
    const [success, neutral, hidden, custom] = items();
    const icon = success.querySelector<HTMLElement>(":scope > .hkui-toast-icon")!;
    expect(icon.getAttribute("aria-hidden")).toBe("true");
    expect(icon.querySelector("svg")).not.toBeNull();
    expect(icon.nextElementSibling!.classList.contains("hkui-toast-title")).toBe(true);
    expect(neutral.querySelector(".hkui-toast-icon")).toBeNull();
    expect(hidden.querySelector(".hkui-toast-icon")).toBeNull();
    expect(custom.querySelector(".hkui-toast-icon svg.mine")).not.toBeNull();
    fixture.destroy();
  });

  it("닫기 버튼에 기본 닫기 아이콘을 그리고 전역 아이콘 설정을 따른다", async () => {
    const { service, fixture } = await setup();
    service.show({ title: "저장했습니다", duration: 0 });
    const item = await vi.waitFor(firstItem);
    const close = item.querySelector<HTMLElement>(".hkui-toast-close")!;
    expect(close.querySelector("svg")).not.toBeNull();
    configureIcons({ close: '<svg class="custom-close" viewBox="0 0 24 24"></svg>' });
    fixture.detectChanges();
    await vi.waitFor(() => expect(close.querySelector("svg.custom-close")).not.toBeNull());
    resetIcons();
    fixture.destroy();
  });
});
