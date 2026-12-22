import type { TemplateGroupId, TemplateSlug } from "@/shared/config/templates";

/** 플레이그라운드에서 전환해 확인하는 템플릿 장면 한 가지. */
interface TemplateScene {
  readonly id: string;
  readonly label: string;
  readonly summary: string;
}

/** 화면 변형·밀도·툴바 스타일 등 여러 축을 조합해 확인하는 옵션 컨트롤 한 가지. */
interface TemplateControl {
  readonly id: string;
  readonly label: string;
  readonly default: string;
  /** 다른 컨트롤의 특정 값일 때만 노출할 조건. */
  readonly when?: { readonly control: string; readonly values: readonly string[] };
  readonly options: readonly { readonly value: string; readonly label: string }[];
}

interface TemplateAlternative {
  readonly name: string;
  readonly reason: string;
}

interface TemplateResponsiveRule {
  readonly area: string;
  readonly desktop: string;
  readonly mobile: string;
}

interface TemplateVisualRule {
  readonly kind: "do" | "avoid";
  readonly title: string;
  readonly detail: string;
}

interface TemplateCode {
  readonly react: string;
  readonly angular: string;
}

/**
 * Templates 갈래의 실전 화면 패턴 항목(ADR 0060).
 * 실제 `@haekii-studio/ui` 컴포넌트와 `--hkui-sys-*` 토큰으로 조립한 화면 예시와 설계 규율을 담는다.
 */
export interface TemplateEntry {
  readonly slug: TemplateSlug;
  readonly previewHref: string;
  readonly group: TemplateGroupId;
  readonly label: string;
  readonly name: string;
  readonly summary: string;
  readonly scenes: readonly TemplateScene[];
  /** 다축 조합 옵션 컨트롤. 있으면 왼쪽 보조 패널의 옵션 탭에 표시한다. */
  readonly controls?: readonly TemplateControl[];
  readonly whenToUse: readonly string[];
  readonly whenNotToUse: readonly string[];
  readonly alternatives: readonly TemplateAlternative[];
  readonly responsiveRules: readonly TemplateResponsiveRule[];
  readonly visualRules: readonly TemplateVisualRule[];
  /** 이 템플릿을 조립할 때 쓴 `@haekii-studio/ui` 컴포넌트 슬러그 목록. */
  readonly components: readonly string[];
  readonly code: TemplateCode;
}
