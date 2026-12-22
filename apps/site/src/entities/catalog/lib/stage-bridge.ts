import type { StageDivided, StageItem, StageMessage } from "../model/sandbox";

/**
 * 무대 iframe 쪽 연결. Angular 견본 문서가 이 함수로 부모 문서와 이야기한다.
 *   - 부모가 보낸 견본 목록(hkui:stage)과 견본 사이 구분선(divided)을 render로 넘긴다. render는 다 그린 뒤 rendered()를 불러
 *     부모에 hkui:rendered(받은 장면 id)를 알린다. 부모는 그 신호를 받고 나서 이 무대를 보인다.
 *   - 견본 높이가 바뀌면 부모에 알린다(hkui:height). 부모는 그만큼 무대를 늘린다.
 *   - 준비되면 hkui:ready를 보내 지금 상태를 받는다.
 * 무대 안의 링크는 이동하지 않는다.
 */
export function connectStage(
  component: string,
  render: (items: StageItem[], rendered: () => void, divided?: StageDivided) => void,
) {
  const post = (message: StageMessage) => parent.postMessage(message, location.origin);
  const stage = document.querySelector<HTMLElement>(".stage");
  const items = document.querySelector<HTMLElement>(".stage-items");

  const postHeight = () => {
    if (!stage || !items) return;
    const { paddingTop, paddingBottom } = getComputedStyle(stage);
    // offsetHeight는 정수로 반올림되어 바깥 무대와 소수점 아래만큼 어긋나므로 실제 높이를 그대로 보낸다.
    // iframe 문서는 넘침을 숨기므로(stage.css) 올림하지 않아도 스크롤바가 생기지 않는다.
    post({
      type: "hkui:height",
      height:
        items.getBoundingClientRect().height + parseFloat(paddingTop) + parseFloat(paddingBottom),
    });
  };

  addEventListener("message", (event: MessageEvent<StageMessage>) => {
    if (event.origin !== location.origin || event.source !== parent) return;
    if (event.data?.type === "hkui:stage" && event.data.component === component) {
      const { scene } = event.data;
      // 다 그렸다는 신호 앞에 지금 높이를 먼저 보내, 부모가 무대를 바꾸는 순간 iframe 높이가 맞게 한다.
      render(
        event.data.items,
        () => {
          postHeight();
          post({ type: "hkui:rendered", scene });
        },
        event.data.divided,
      );
    }
  });

  document.addEventListener(
    "click",
    (event) => {
      if ((event.target as Element | null)?.closest("a")) event.preventDefault();
    },
    true,
  );

  // 부모가 정한 견본 자리(align=start면 위쪽)·폭(width=fill이면 한 열을 채움)·최소 높이(min)·배경(backdrop=material)을
  // 무대에 옮긴다.
  const params = new URLSearchParams(location.search);
  const min = params.get("min");
  if (stage && min) stage.style.setProperty("--stage-min", min);
  const align = params.get("align");
  if (stage && align) stage.dataset.align = align;
  const width = params.get("width");
  if (stage && width) stage.dataset.width = width;
  const backdrop = params.get("backdrop");
  if (stage && backdrop === "material") stage.dataset.materialStage = "";
  // 단일 샌드박스에 들어가면(embedded=1) 바깥 무대가 배경을 그리므로 안쪽은 투명하게 비우고, 여백은 바깥 무대와 같게 둔다.
  if (params.get("embedded") === "1") {
    document.documentElement.dataset.embedded = "";
    if (stage) stage.dataset.embedded = "";
  }
  if (items) new ResizeObserver(postHeight).observe(items);
  post({ type: "hkui:ready" });
}
