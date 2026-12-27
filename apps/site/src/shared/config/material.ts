// 사이트가 기억하는 재질 선택. 기본값("solid")은 저장하지 않고 루트 속성을 지운다.
export const MATERIAL = {
  storageKey: "hkui-site-material",
  attribute: "hkuiMaterial",
  fallback: "solid",
  label: "재질",
  options: [
    { value: "solid", label: "솔리드" },
    { value: "frost", label: "프로스트" },
  ],
} as const;
