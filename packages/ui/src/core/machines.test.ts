import { describe, expect, it, vi } from "vitest";
import * as combobox from "./machines/combobox.js";
import * as dropdownMenu from "./machines/dropdown-menu.js";
import * as popover from "./machines/popover.js";
import * as tabs from "./machines/tabs.js";
import * as toast from "./machines/toast.js";
import * as tooltip from "./machines/tooltip.js";

const items = [
  { value: "doc", label: "Documents" },
  { value: "plan", label: "Project plan" },
  { value: "archive", label: "Archive", disabled: true },
];

describe("combobox", () => {
  it("대소문자 없이 이름 일부로 목록을 좁힌다", () => {
    const values = (query: string) =>
      combobox.filterComboboxItems(items, query).map((item) => item.value);
    expect(values("PLAN")).toEqual(["plan"]);
    expect(values("  ")).toEqual(["doc", "plan", "archive"]);
    expect(values("zzz")).toEqual([]);
  });

  it("빈 질의도 원래 배열이 아닌 새 배열을 돌려준다", () => {
    expect(combobox.filterComboboxItems(items, "")).not.toBe(items);
  });

  it("목록 모음이 값·이름·비활성을 같은 규칙으로 읽는다", () => {
    const collection = combobox.createComboboxCollection(items);
    expect(collection.size).toBe(3);
    expect(collection.getItemValue(items[1])).toBe("plan");
    expect(collection.stringifyItem(items[1])).toBe("Project plan");
    expect(collection.getItemDisabled(items[2])).toBe(true);
    expect(collection.getItemDisabled(items[0])).toBe(false);
    expect(collection.find("doc")).toBe(items[0]);
  });

  it("기본값과 상태 기계를 낸다", () => {
    expect(combobox.COMBOBOX_DEFAULTS).toEqual({
      openOnClick: true,
      positioning: { placement: "bottom-start", gutter: 4, sameWidth: true, strategy: "fixed" },
    });
    expect(combobox.machine).toBeDefined();
    expect(typeof combobox.connect).toBe("function");
  });
});

describe("dropdown-menu · tooltip · tabs · popover", () => {
  it("드롭다운 메뉴는 버튼 아래 시작 쪽에 4px 띄워 붙는다", () => {
    expect(dropdownMenu.DROPDOWN_MENU_DEFAULTS.positioning).toBe(
      dropdownMenu.DROPDOWN_MENU_POSITIONING,
    );
    expect(dropdownMenu.DROPDOWN_MENU_POSITIONING).toEqual({
      placement: "bottom-start",
      gutter: 4,
      strategy: "fixed",
    });
    expect(dropdownMenu.machine).toBeDefined();
    expect(typeof dropdownMenu.connect).toBe("function");
  });

  it("툴팁은 500ms 뒤 열리고 100ms 뒤 닫히며 위쪽에 붙는다", () => {
    expect(tooltip.TOOLTIP_DEFAULTS).toEqual({
      openDelay: 500,
      closeDelay: 100,
      positioning: { placement: "top", gutter: 6, strategy: "fixed" },
    });
    expect(tooltip.machine).toBeDefined();
    expect(typeof tooltip.connect).toBe("function");
  });

  it("탭은 가로 방향·옮기면 바로 고르기·끝에서 돌아가기다", () => {
    expect(tabs.TABS_DEFAULTS).toEqual({
      orientation: "horizontal",
      activationMode: "automatic",
      loopFocus: true,
    });
    expect(tabs.machine).toBeDefined();
    expect(typeof tabs.connect).toBe("function");
  });

  it("날짜 선택기 팝업은 zag가 초점을 옮기지 않게 둔다", () => {
    expect(popover.DATE_PICKER_POPOVER_DEFAULTS).toEqual({
      positioning: { placement: "bottom-start", gutter: 4, strategy: "fixed" },
      autoFocus: false,
      portalled: true,
    });
    expect(popover.machine).toBeDefined();
    expect(typeof popover.connect).toBe("function");
  });
});

describe("toast", () => {
  it("알림판 기본값을 입힌 저장소를 만들고 덮어쓸 수 있다", () => {
    const store = toast.createHkuiToastStore();
    expect(store.attrs).toMatchObject({
      placement: "bottom-end",
      overlap: false,
      gap: 8,
      duration: 5000,
      pauseOnPageIdle: false,
    });
    expect(toast.createHkuiToastStore({ placement: "top-end" }).attrs.placement).toBe("top-end");
    expect(toast.group.machine).toBeDefined();
    expect(toast.machine).toBeDefined();
  });

  it("기본은 5000ms이고 0이면 스스로 닫히지 않는다", () => {
    expect(toast.toZagToastOptions({ title: "문서를 저장했습니다" })).toMatchObject({
      title: "문서를 저장했습니다",
      type: "info",
      duration: toast.TOAST_DEFAULT_DURATION,
      closable: true,
      meta: { color: "neutral" },
    });
    expect(toast.toZagToastOptions({ title: "업로드 중", duration: 0 }).duration).toBe(Infinity);
    expect(toast.toZagToastOptions({ title: "곧 닫힘", duration: 1000 }).duration).toBe(1000);
  });

  it("색을 zag 종류로 옮기고 원래 색·재질·입체감은 meta에 남긴다", () => {
    const options = toast.toZagToastOptions({
      title: "저장하지 못했습니다",
      description: "잠시 뒤 다시 시도해 주세요.",
      color: "danger",
      material: "glass",
      depth: "raised",
    });
    expect(options.type).toBe("error");
    expect(options.description).toBe("잠시 뒤 다시 시도해 주세요.");
    expect(options.meta).toEqual({ color: "danger", material: "glass", depth: "raised" });
    const type = (color: toast.HkuiToastColor) =>
      toast.toZagToastOptions({ title: "a", color }).type;
    expect(type("success")).toBe("success");
    expect(type("warning")).toBe("warning");
    expect(type("info")).toBe("info");
    expect(type("brand")).toBe("info");
    expect(toast.toZagToastOptions({ title: "a" })).not.toHaveProperty("description");
    expect(toast.toZagToastOptions({ title: "a" })).not.toHaveProperty("action");
  });

  it("아이콘 지정(SVG 문자열·false)을 meta에 남기고, 생략하면 meta에 두지 않는다", () => {
    const svg = '<svg viewBox="0 0 24 24"><path d="M4 4h16"/></svg>';
    expect(toast.toZagToastOptions({ title: "a", icon: svg }).meta).toEqual({
      color: "neutral",
      icon: svg,
    });
    expect(toast.toZagToastOptions({ title: "a", color: "success", icon: false }).meta).toEqual({
      color: "success",
      icon: false,
    });
    expect(toast.toZagToastOptions({ title: "a" }).meta).not.toHaveProperty("icon");
  });

  it("동작을 그대로 넘긴다", () => {
    const onClick = vi.fn();
    const options = toast.toZagToastOptions({
      title: "문서를 삭제했습니다",
      action: { label: "되돌리기", onClick },
    });
    expect(options.action?.label).toBe("되돌리기");
    options.action?.onClick();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("저장소로 토스트를 띄우고 닫고 지운다", () => {
    const store = toast.createHkuiToastStore();
    const id = store.create(
      toast.toZagToastOptions({ title: "문서를 저장했습니다", color: "success", id: "saved" }),
    );
    expect(id).toBe("saved");
    expect(store.getCount()).toBe(1);
    expect(store.isVisible(id)).toBe(true);
    // zag 성공 토스트의 기본(2000ms)이 아니라 hkui 기본 5000ms가 들어간다.
    expect(store.getVisibleToasts()[0]).toMatchObject({
      type: "success",
      duration: 5000,
      meta: { color: "success" },
    });

    store.dismiss(id);
    // 닫기는 나가는 움직임을 위해 바로 지우지 않고, 닫히는 중인 토스트를 다시 띄우는 호출은 무시한다.
    expect(store.getCount()).toBe(1);
    store.create(toast.toZagToastOptions({ title: "다시", id }));
    expect(store.getVisibleToasts()[0]).toMatchObject({ title: "문서를 저장했습니다" });

    store.remove(id);
    expect(store.getCount()).toBe(0);
    expect(store.isDismissed(id)).toBe(true);
  });

  it("구독자에게 새 토스트를 알린다", () => {
    const store = toast.createHkuiToastStore();
    const seen: unknown[] = [];
    const unsubscribe = store.subscribe((data) => seen.push(data));
    store.create(toast.toZagToastOptions({ title: "a", id: "one" }));
    unsubscribe();
    store.create(toast.toZagToastOptions({ title: "b", id: "two" }));
    expect(seen).toHaveLength(1);
    expect(seen[0]).toMatchObject({ id: "one", title: "a" });
  });
});
