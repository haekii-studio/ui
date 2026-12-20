import { afterEach, describe, expect, it } from "vitest";
import { createBootCoverMarkup } from "../../core/utils/boot-cover";
import {
  DEFAULT_BOOT_COVER_ID,
  DEFAULT_BOOT_STYLE_ID,
  dismissBootCover,
  whenDrawn,
} from "../../core/utils/page-transition";
import "../cdn";
import { axeViolations, mount } from "../shared/test-utils";
import type { HkuiPageProgress } from "./hkui-page-progress";

afterEach(() => {
  document.body.replaceChildren();
  document.getElementById(DEFAULT_BOOT_COVER_ID)?.remove();
  document.getElementById(DEFAULT_BOOT_STYLE_ID)?.remove();
  document.documentElement.removeAttribute("data-hkui-boot-scheme");
  document.documentElement.removeAttribute("data-hkui-boot-logo");
});

describe("hkui-page-progress", () => {
  it("delay 안에 끝나면 표시하지 않고, 지연 시간을 넘기면 running → finishing → idle로 전환한다", async () => {
    const [host] = (await mount(
      `<hkui-page-progress delay="30" min-duration="50" label="화면 이동 중"></hkui-page-progress>`,
    )) as HkuiPageProgress[];
    const bar = host.querySelector<HTMLElement>(".hkui-page-progress")!;
    expect(bar.dataset.phase).toBe("idle");

    // 30ms 안에 종료되면 표시하지 않는다.
    host.active = true;
    await host.updateComplete;
    await new Promise((r) => setTimeout(r, 10));
    host.active = false;
    await host.updateComplete;
    await new Promise((r) => setTimeout(r, 40));
    expect(bar.dataset.phase).toBe("idle");

    // 30ms를 넘기면 running으로 진입하고, 상태 문구를 노출한다.
    host.active = true;
    await host.updateComplete;
    await new Promise((r) => setTimeout(r, 50));
    await host.updateComplete;
    expect(bar.dataset.phase).toBe("running");
    expect(bar.querySelector(".hkui-page-progress-status")?.textContent).toBe("화면 이동 중");

    // 종료 후 최소 유지 시간과 정리 시간이 지나면 idle로 복귀한다.
    host.active = false;
    await host.updateComplete;
    await new Promise((r) => setTimeout(r, 400));
    await host.updateComplete;
    expect(bar.dataset.phase).toBe("idle");
  });

  it("색 속성을 반영하고 접근성 규칙 위반이 없다", async () => {
    await mount(
      `<hkui-page-progress active delay="0" color="success" label="데이터 준비 중"></hkui-page-progress>`,
    );
    await new Promise((r) => setTimeout(r, 20));
    const bar = document.querySelector<HTMLElement>(".hkui-page-progress")!;
    expect(bar.dataset.color).toBe("success");
    expect(bar.dataset.phase).toBe("running");
    expect(await axeViolations()).toEqual([]);
  });

  it("dismissBootCover와 whenDrawn이 실제 브라우저 DOM에서 부트 스플래시와 스타일을 정리한다", async () => {
    const markup = createBootCoverMarkup();
    const style = document.createElement("style");
    style.id = markup.styleId;
    style.textContent = markup.style;
    document.head.append(style);

    const wrap = document.createElement("div");
    wrap.innerHTML = markup.html;
    document.body.append(wrap.firstElementChild!);

    let drawnCount = 0;
    const cancelDrawn = whenDrawn(() => {
      drawnCount += 1;
    }, 60);
    const cancelDismiss = dismissBootCover({ minShownMs: 0, drawnCapMs: 40, fallbackRemoveMs: 60 });
    await new Promise((r) => setTimeout(r, 220));
    cancelDrawn();
    cancelDismiss();

    expect(drawnCount).toBe(1);
    expect(document.getElementById(DEFAULT_BOOT_COVER_ID)).toBeNull();
    expect(document.getElementById(DEFAULT_BOOT_STYLE_ID)).toBeNull();
  });
});
