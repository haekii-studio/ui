/**
 * 글자 없이 아이콘(svg·img)만 있는지. 앞뒤 장식(slot="start"·"end")처럼 slot 속성이 있는 자식은 빼고 본다.
 * 버튼이 정사각형 아이콘 버튼(data-icon-only)이 될지 정할 때 React·Angular 구현이 같은 규칙으로 쓴다.
 */
export function isIconOnly(element: Element): boolean {
  const text = [...element.childNodes]
    .filter((node) => !(node instanceof Element && node.hasAttribute("slot")))
    .map((node) => node.textContent ?? "")
    .join("")
    .trim();
  return text === "" && element.querySelector(":scope > :is(svg, img)") !== null;
}
