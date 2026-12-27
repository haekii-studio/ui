// 사이트가 기억하는 입체감 선택. 기본값("flat")은 저장하지 않고 루트 속성을 지운다.
export const DEPTH = {
  storageKey: "hkui-site-depth",
  attribute: "hkuiDepth",
  fallback: "flat",
  label: "입체감",
  options: [
    { value: "flat", label: "면" },
    { value: "raised", label: "입체" },
  ],
} as const;
