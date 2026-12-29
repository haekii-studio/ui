import { describe, expect, it } from "vitest";
import { attachTableColumnResize } from "./table-resize";

// Node 테스트 환경용 최소 DOM 흉내. 실제 브라우저 폭과 포인터 조절은 React/Angular 브라우저 테스트가 검증한다.
function createFakeTable() {
  const widths = [300, 120, 180];
  const makeListeners = () => new Map<string, Set<(event: unknown) => void>>();

  const makeHandle = () => {
    const attrs = new Map<string, string>();
    const listeners = makeListeners();
    return {
      className: "",
      tabIndex: -1,
      dataset: {} as Record<string, string>,
      removed: false,
      setAttribute(name: string, value: string) {
        attrs.set(name, value);
      },
      getAttribute(name: string) {
        return attrs.get(name) ?? null;
      },
      addEventListener(name: string, fn: (event: unknown) => void) {
        if (!listeners.has(name)) listeners.set(name, new Set());
        listeners.get(name)!.add(fn);
      },
      removeEventListener(name: string, fn: (event: unknown) => void) {
        listeners.get(name)?.delete(fn);
      },
      dispatch(name: string, event: unknown) {
        listeners.get(name)?.forEach((fn) => fn(event));
      },
      setPointerCapture() {},
      releasePointerCapture() {},
      remove() {
        this.removed = true;
      },
    };
  };

  const makeCell = (text: string, index: number, initialWidth = "") => {
    const children: ReturnType<typeof makeHandle>[] = [];
    return {
      tagName: "TH",
      textContent: text,
      style: { width: initialWidth },
      children,
      append(node: ReturnType<typeof makeHandle>) {
        children.push(node);
      },
      getBoundingClientRect() {
        return { width: widths[index] };
      },
    };
  };

  const cells = [
    makeCell("항목", 0, "50%"),
    makeCell("상태", 1, "20%"),
    makeCell("작업", 2, "30%"),
  ];
  const table = {
    tHead: { rows: [{ cells }] },
    dataset: {} as Record<string, string>,
    ownerDocument: { createElement: () => makeHandle() },
    getBoundingClientRect() {
      return { width: 600 };
    },
  };

  return { table: table as unknown as HTMLTableElement, rawTable: table, cells };
}

describe("attachTableColumnResize", () => {
  it("마지막 열을 제외한 머리 칸에 핸들을 붙이고 인접 열 폭을 % 합 100%로 상쇄 조절한다", () => {
    const { table, rawTable, cells } = createFakeTable();
    const cleanup = attachTableColumnResize(table, { minColumnWidth: 56 });

    expect(cells[0].children).toHaveLength(1);
    expect(cells[1].children).toHaveLength(1);
    expect(cells[2].children).toHaveLength(0);

    const handle = cells[0].children[0];
    expect(handle.getAttribute("role")).toBe("separator");
    expect(handle.getAttribute("aria-label")).toBe("항목 열 폭 조절");

    handle.dispatch("pointerdown", {
      button: 0,
      pointerType: "mouse",
      pointerId: 1,
      clientX: 100,
      preventDefault() {},
      stopPropagation() {},
    });
    expect(rawTable.dataset.resizing).toBe("");
    handle.dispatch("pointermove", { pointerId: 1, clientX: 160 });

    const sum = cells.reduce((acc, cell) => acc + Number.parseFloat(cell.style.width), 0);
    expect(sum).toBeCloseTo(100, 2);
    expect(Number.parseFloat(cells[0].style.width)).toBeCloseTo(60, 2);
    expect(Number.parseFloat(cells[1].style.width)).toBeCloseTo(10, 2);

    handle.dispatch("pointerup", { pointerId: 1 });
    expect(rawTable.dataset.resizing).toBeUndefined();

    // 더블클릭 시 초기 비율로 복원된다.
    handle.dispatch("dblclick", { preventDefault() {}, stopPropagation() {} });
    expect(cells.map((cell) => cell.style.width)).toEqual(["50%", "20%", "30%"]);

    cleanup();
    expect(handle.removed).toBe(true);
  });

  it("키보드 방향키와 Home 키로 조절하고 원복할 수 있다", () => {
    const { table, cells } = createFakeTable();
    const cleanup = attachTableColumnResize(table, { minColumnWidth: 56 });
    const handle = cells[0].children[0];

    handle.dispatch("keydown", { key: "ArrowRight", preventDefault() {} });
    expect(Number.parseFloat(cells[0].style.width)).toBeGreaterThan(50);

    handle.dispatch("keydown", { key: "Home", preventDefault() {} });
    expect(cells.map((cell) => cell.style.width)).toEqual(["50%", "20%", "30%"]);

    cleanup();
  });
});
