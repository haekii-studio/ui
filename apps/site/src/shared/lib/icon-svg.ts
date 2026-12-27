import solar from "@iconify-json/solar/icons.json";
import { getIconData, iconToSVG } from "@iconify/utils";
import { SITE_ICONS, type IconName } from "../config/site-icons";

/**
 * Solar 선 스타일 아이콘(@iconify-json/solar, CC BY 4.0)의 viewBox와 안쪽 SVG(ADR 0029 · 0057).
 * 빌드 때 펼쳐 사이트 UI와 견본 문서에 넘긴다.
 */
export function iconSvg(name: IconName) {
  const solarName = `${SITE_ICONS[name]}-linear`;
  const data = getIconData(solar, solarName);
  if (!data) throw new Error(`Solar 아이콘에 없는 이름입니다: ${solarName}`);
  const { attributes, body } = iconToSVG(data);
  return { viewBox: attributes.viewBox, body };
}
