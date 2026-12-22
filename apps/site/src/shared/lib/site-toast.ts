/**
 * 문서 사이트 전용 경량 토스트 도우미.
 * 디자인 시스템의 `.hkui-toaster` · `.hkui-toast` 스타일과 브라우저 기본 Popover API를 그대로 사용한다.
 */
interface SiteToastOptions {
  title: string;
  description?: string;
  color?: "neutral" | "brand" | "success" | "warning" | "danger";
  duration?: number;
}

const TOASTER_ATTR = "data-site-toaster";

function getToaster(): HTMLElement {
  let toaster = document.body.querySelector<HTMLElement>(`[${TOASTER_ATTR}]`);
  if (!toaster) {
    toaster = document.createElement("div");
    toaster.className = "hkui-toaster";
    toaster.setAttribute("popover", "manual");
    toaster.setAttribute("aria-live", "polite");
    toaster.setAttribute(TOASTER_ATTR, "");
    document.body.append(toaster);
  }
  if (!toaster.matches(":popover-open")) {
    try {
      toaster.showPopover();
    } catch {
      // Popover API를 지원하지 않는 환경에서는 일반 고정 요소로 표시한다.
    }
  }
  return toaster;
}

export function showSiteToast({
  title,
  description,
  color = "neutral",
  duration = 2800,
}: SiteToastOptions) {
  const toaster = getToaster();
  const item = document.createElement("div");
  item.className = "hkui-toast";
  item.setAttribute("role", color === "danger" ? "alert" : "status");
  if (color !== "neutral") item.dataset.color = color;

  const titleEl = document.createElement("p");
  titleEl.className = "hkui-toast-title";
  titleEl.textContent = title;
  item.append(titleEl);

  if (description) {
    const descEl = document.createElement("p");
    descEl.className = "hkui-toast-description";
    descEl.textContent = description;
    item.append(descEl);
  }

  toaster.append(item);

  window.setTimeout(() => {
    item.remove();
    if (toaster.childElementCount === 0 && toaster.matches(":popover-open")) {
      try {
        toaster.hidePopover();
      } catch {
        // ignore
      }
    }
  }, duration);
}
