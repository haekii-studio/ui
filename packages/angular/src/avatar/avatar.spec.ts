import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { avatarInitials } from "@haekii-studio/ui/core/initials";
import axe from "axe-core";
import { HkuiAvatar, HkuiAvatarGroup } from "./avatar";

// 네트워크 없이 늘 불러와지는 사진과 늘 실패하는 사진.
const PHOTO =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="teal"/></svg>',
  );
const BROKEN = "data:image/png;base64,AAAA";

@Component({
  imports: [HkuiAvatar, HkuiAvatarGroup],
  template: `
    <main>
      <span
        hkuiAvatar
        [src]="photo"
        name="김지현"
        color="brand"
        size="l"
        shape="rounded"
        art="pixel"
      ></span>
      <span hkuiAvatar name="Alex Morgan"></span>
      <span hkuiAvatar [src]="broken()" name="박서준"></span>
      <span hkuiAvatar name="디자인 팀" initials="DT" alt=""></span>
      <div hkuiAvatarGroup label="참여자">
        <span hkuiAvatar name="김지현"></span>
        <span hkuiAvatar name="Alex Morgan"></span>
      </div>
    </main>
  `,
})
class Host {
  readonly photo = PHOTO;
  readonly broken = signal(BROKEN);
}

const render = async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  return fixture;
};

/** 오류 이벤트가 오고 다시 그려질 때까지 조건을 되풀이해 본다. */
const until = async (check: () => boolean) => {
  for (let tries = 0; tries < 50 && !check(); tries++)
    await new Promise((resolve) => setTimeout(resolve, 20));
};

describe("avatarInitials", () => {
  it("한글 이름은 앞 두 글자, 그 밖의 이름은 단어 첫 글자 두 개다", () => {
    expect(avatarInitials("김지현")).toBe("김지");
    expect(avatarInitials("Alex Morgan")).toBe("AM");
  });
});

describe("HkuiAvatar", () => {
  it("사진을 보일 때는 이름을 alt로 준다", async () => {
    const host = (await render()).nativeElement as HTMLElement;
    const avatar = host.querySelector<HTMLElement>("span[hkuiAvatar]")!;
    expect(avatar.className).toBe("hkui-avatar");
    expect(avatar.dataset["color"]).toBe("brand");
    expect(avatar.dataset["size"]).toBe("l");
    expect(avatar.dataset["shape"]).toBe("rounded");
    expect(avatar.dataset["art"]).toBe("pixel");
    expect(avatar.querySelector("img")!.alt).toBe("김지현");
    expect(avatar.hasAttribute("role")).toBe(false);
  });

  it("사진이 없으면 이니셜을 보이고 붙은 요소가 이름을 받는다", async () => {
    const host = (await render()).nativeElement as HTMLElement;
    const avatar = host.querySelectorAll<HTMLElement>("span[hkuiAvatar]")[1];
    expect(avatar.getAttribute("role")).toBe("img");
    expect(avatar.getAttribute("aria-label")).toBe("Alex Morgan");
    const fallback = avatar.querySelector(".hkui-avatar-fallback")!;
    expect(fallback.textContent!.trim()).toBe("AM");
    expect(fallback.getAttribute("aria-hidden")).toBe("true");
  });

  it("사진을 불러오지 못하면 이니셜로 바꾸고, 주소를 바꾸면 다시 시도한다", async () => {
    const fixture = await render();
    const avatar = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
      "span[hkuiAvatar]",
    )[2];
    await until(() => {
      fixture.detectChanges();
      return avatar.querySelector("img") === null;
    });
    expect(avatar.querySelector("img")).toBeNull();
    expect(avatar.textContent!.trim()).toBe("박서");
    fixture.componentInstance.broken.set(PHOTO);
    await fixture.whenStable();
    expect(avatar.querySelector("img")).not.toBeNull();
  });

  it("initials로 이니셜을 정하고, 빈 alt면 꾸밈으로 둔다", async () => {
    const host = (await render()).nativeElement as HTMLElement;
    const avatar = host.querySelectorAll<HTMLElement>("span[hkuiAvatar]")[3];
    expect(avatar.textContent!.trim()).toBe("DT");
    expect(avatar.hasAttribute("role")).toBe(false);
    expect(avatar.getAttribute("aria-hidden")).toBe("true");
  });

  it("묶음은 이름 붙은 group이 된다", async () => {
    const host = (await render()).nativeElement as HTMLElement;
    const group = host.querySelector<HTMLElement>("[hkuiAvatarGroup]")!;
    expect(group.className).toBe("hkui-avatar-group");
    expect(group.getAttribute("role")).toBe("group");
    expect(group.getAttribute("aria-label")).toBe("참여자");
  });

  it("접근성 규칙을 어기지 않는다", async () => {
    const result = await axe.run((await render()).nativeElement as HTMLElement);
    expect(result.violations).toEqual([]);
  });
});
