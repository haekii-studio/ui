import { booleanAttribute, Directive, input } from "@angular/core";
import type { Contract } from "@haekii-studio/ui/contract";

type SidebarNavigationContract = Contract["sidebarNavigation"];

/**
 * 사이드바. 원래 nav 요소에 붙여 디자인 시스템 CSS(.hkui-sidebar-navigation)의 왼쪽 메뉴로 만든다.
 * 안에 머리말·본문·묶음·항목을 .hkui-sidebar-navigation-* 클래스로 그대로 적고, 현재 화면 항목에 aria-current="page"를 준다.
 * 개수·상태 알약은 .hkui-sidebar-navigation-badge, 단축키·이동 화살표처럼 배경 없는 끝 보조 요소는 .hkui-sidebar-navigation-end를 쓴다.
 * 라우터 링크는 routerLinkActive의 ariaCurrentWhenActive로 현재 위치를 이을 수 있다.
 *
 * @example
 * ```html
 * <nav hkuiSidebarNavigation>
 *   <div class="hkui-sidebar-navigation-body">
 *     <section class="hkui-sidebar-navigation-group" aria-labelledby="nav-work">
 *       <h2 id="nav-work" class="hkui-sidebar-navigation-heading">업무</h2>
 *       <ul class="hkui-sidebar-navigation-list">
 *         <li>
 *           <a class="hkui-sidebar-navigation-item" routerLink="/schedule"
 *              routerLinkActive ariaCurrentWhenActive="page">
 *             <span class="hkui-sidebar-navigation-label">일정</span>
 *           </a>
 *         </li>
 *       </ul>
 *     </section>
 *   </div>
 * </nav>
 * ```
 */
@Directive({
  selector: "nav[hkuiSidebarNavigation]",
  host: {
    class: "hkui-sidebar-navigation",
    "[attr.aria-label]": "label()",
    "[attr.data-size]": "size() ?? null",
    "[attr.data-depth]": "depth() || null",
    "[attr.data-collapsed]": "collapsed() ? '' : null",
  },
})
export class HkuiSidebarNavigation {
  /**
   * 항목 높이와 글자 크기
   * @default "m"
   */
  readonly size = input<SidebarNavigationContract["size"]>();
  /** 면의 입체감. 생략하면 테마 입체감을 따른다 */
  readonly depth = input<SidebarNavigationContract["depth"]>();
  /** 아이콘만 남는 좁은 레일로 접는다. 이름은 화면에서만 숨겨 그대로 읽힌다 */
  readonly collapsed = input(false, { transform: booleanAttribute });
  /**
   * 탐색 영역의 이름(aria-label)
   * @default "주 메뉴"
   */
  readonly label = input("주 메뉴");
}
