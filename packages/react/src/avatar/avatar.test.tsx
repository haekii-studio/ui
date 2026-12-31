import "@haekii-studio/ui/styles.css";
import axe from "axe-core";
import { describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-react";
import { Avatar, AvatarGroup } from "./avatar";
import { avatarInitials } from "@haekii-studio/ui/core/initials";

// 네트워크 없이 늘 불러와지는 사진과 늘 실패하는 사진.
const PHOTO =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="teal"/></svg>',
  );
const BROKEN = "data:image/png;base64,AAAA";

describe("avatarInitials", () => {
  it("한글 이름은 앞 두 글자, 그 밖의 이름은 단어 첫 글자 두 개다", () => {
    expect(avatarInitials("김지현")).toBe("김지");
    expect(avatarInitials("Alex Morgan")).toBe("AM");
  });
});

describe("Avatar", () => {
  it("사진을 불러오면 이름을 alt로 준 사진을 칸에 채운다", async () => {
    const { container } = await render(
      <main>
        <Avatar src={PHOTO} name="김지현" color="brand" size="xl" shape="rounded" />
      </main>,
    );
    const avatar = container.querySelector<HTMLElement>(".hkui-avatar")!;
    expect(avatar.dataset.color).toBe("brand");
    expect(avatar.dataset.size).toBe("xl");
    expect(avatar.dataset.shape).toBe("rounded");
    await vi.waitFor(() => expect(avatar.querySelector("img")).not.toBeNull());
    const img = avatar.querySelector("img")!;
    expect(img.alt).toBe("김지현");
    expect(avatar.hasAttribute("role")).toBe(false);
    expect(avatar.querySelector(".hkui-avatar-fallback")).toBeNull();
    const result = await axe.run(container);
    expect(result.violations.map((violation) => violation.id)).toEqual([]);
  });

  it("사진이 없거나 불러오지 못하면 이니셜을 보이고 겉 요소가 이름을 받는다", async () => {
    const { container } = await render(
      <main>
        <Avatar name="Alex Morgan" />
        <Avatar src={BROKEN} name="김지현" />
      </main>,
    );
    const [plain, broken] = container.querySelectorAll<HTMLElement>(".hkui-avatar");
    expect(plain.getAttribute("role")).toBe("img");
    expect(plain.getAttribute("aria-label")).toBe("Alex Morgan");
    expect(plain.querySelector(".hkui-avatar-fallback")!.textContent).toBe("AM");
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(broken.querySelector("img")).toBeNull();
    expect(broken.getAttribute("aria-label")).toBe("김지현");
    expect(broken.querySelector(".hkui-avatar-fallback")!.textContent).toBe("김지");
    const result = await axe.run(container);
    expect(result.violations.map((violation) => violation.id)).toEqual([]);
  });

  it("fallback으로 이니셜 대신 내용을 정하고, 빈 alt면 꾸밈으로 둔다", async () => {
    const { container } = await render(<Avatar name="디자인 팀" alt="" fallback="DT" />);
    const avatar = container.querySelector<HTMLElement>(".hkui-avatar")!;
    expect(avatar.textContent).toBe("DT");
    expect(avatar.hasAttribute("role")).toBe(false);
    expect(avatar.getAttribute("aria-hidden")).toBe("true");
  });

  it("묶음은 이름을 가진 group이고 아바타가 겹친다", async () => {
    const { container } = await render(
      <main>
        <AvatarGroup label="참여자">
          <Avatar name="김지현" />
          <Avatar name="Alex Morgan" />
        </AvatarGroup>
      </main>,
    );
    const group = container.querySelector<HTMLElement>(".hkui-avatar-group")!;
    expect(group.getAttribute("role")).toBe("group");
    expect(group.getAttribute("aria-label")).toBe("참여자");
    const [first, second] = [...group.querySelectorAll(".hkui-avatar")].map((node) =>
      node.getBoundingClientRect(),
    );
    expect(second.left).toBeLessThan(first.right);
    const result = await axe.run(container);
    expect(result.violations.map((violation) => violation.id)).toEqual([]);
  });

  it("art='pixel'을 주면 확대해도 픽셀 결을 유지한다", async () => {
    const { container } = await render(
      <main>
        <Avatar src={PHOTO} name="모찌" art="pixel" />
      </main>,
    );
    const avatar = container.querySelector<HTMLElement>(".hkui-avatar")!;
    expect(avatar.dataset.art).toBe("pixel");
    await vi.waitFor(() => expect(avatar.querySelector("img")).not.toBeNull());
    expect(getComputedStyle(avatar.querySelector("img")!).imageRendering).toBe("pixelated");
  });

  it("coarse 포인터에서 기본 m 아바타 크기가 1.3125배(42px)로 커진다", async () => {
    const { container } = await render(
      <div data-hkui-pointer="coarse">
        <Avatar name="김지현" />
      </div>,
    );
    const avatar = container.querySelector<HTMLElement>(".hkui-avatar")!;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    expect(avatar.getBoundingClientRect().height).toBeCloseTo(2 * 1.3125 * rem, 1);
  });
});
