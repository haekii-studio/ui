import type { IconName } from "@/shared/config/site-icons";
import { iconSvg } from "@/shared/lib/icon-svg";
import { BUTTON_ICONS } from "../entries/button/sandbox";
import { EMPTY_STATE_ICONS, type EmptyStateIcon } from "../entries/empty-state/sandbox";
import {
  SIDEBAR_NAVIGATION_ICONS,
  type SidebarNavigationIcon,
} from "../entries/sidebar-navigation/sandbox";
import { TABS_ICONS, type TabsIcon } from "../entries/tabs/sandbox";

type IconData = ReturnType<typeof iconSvg>;

const byRole = <Role extends string>(icons: Record<Role, IconName>) =>
  Object.fromEntries(
    Object.entries<IconName>(icons).map(([role, icon]) => [role, iconSvg(icon)]),
  ) as Record<Role, IconData>;

/**
 * 예시가 쓰는 아이콘을 빌드 때 SVG 조각으로 펼친 묶음. 버튼류는 역할(leading·only·note),
 * 사이드바·빈 상태·탭은 항목 역할 이름 그대로 싣는다. React 미리보기와 정적 카드 렌더러가 함께 쓴다.
 */
export const EXAMPLE_ICONS = {
  leading: iconSvg(BUTTON_ICONS.leading),
  only: iconSvg(BUTTON_ICONS.only),
  note: iconSvg(BUTTON_ICONS.note),
  ...byRole<SidebarNavigationIcon>(SIDEBAR_NAVIGATION_ICONS),
  ...byRole<EmptyStateIcon>(EMPTY_STATE_ICONS),
  ...byRole<TabsIcon>(TABS_ICONS),
};
