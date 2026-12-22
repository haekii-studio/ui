import { Button, useToast } from "@haekii-studio/ui-react";
import {
  toastOptions,
  toastText,
  type EmptyStateIcon,
  type SidebarNavigationIcon,
  type TabsIcon,
  type ToastValues,
} from "@/entities/catalog/client";

export interface Icon {
  viewBox: string;
  body: string;
}

/** 예시가 쓰는 아이콘 묶음. 버튼류의 역할 아이콘과 사이드바 항목·탭·빈 상태 아이콘이다. */
export type ExampleIcons = Record<
  "leading" | "only" | "note" | SidebarNavigationIcon | TabsIcon | EmptyStateIcon,
  Icon
>;

export const Svg = ({ icon }: { icon: Icon }) => (
  <svg
    aria-hidden="true"
    width="1em"
    height="1em"
    viewBox={icon.viewBox}
    dangerouslySetInnerHTML={{ __html: icon.body }}
  />
);

/** 토스트 예시 버튼. 바깥 ToastProvider가 띄우는 알림판을 쓴다. */
export function ToastTriggerButton({ item }: { item: ToastValues }) {
  const toast = useToast();
  return (
    <Button variant="filled" onClick={() => toast.show(toastOptions(item))}>
      {toastText(item.color).trigger}
    </Button>
  );
}
