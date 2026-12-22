// 컴포넌트 문서 한 장을 이루는 데이터. 쓰임 글은 사람이 쓰고, 값 목록과 속성 표는 원천에서 읽는다.

/** 공식 프레임워크 구현. React·Angular가 같은 표준 CSS와 Zag.js 코어를 공유한다. */
export type Impl = "react" | "angular";

/** 사람이 쓰는 쓰임 안내. */
export interface ComponentGuide {
  slug: string;
  name: string;
  summary: string;
  whenToUse: string[];
  whenNotToUse: string[];
  alternatives: { name: string; reason: string }[];
  accessibility: string[];
  keyboard: { keys: string; action: string }[];
}
