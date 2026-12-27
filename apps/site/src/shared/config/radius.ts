// 사이트가 기억하는 라운드(모서리 둥글기) 선택. 기본값("m")은 저장하지 않고 루트 속성을 지운다.
export const RADIUS = {
  storageKey: "hkui-site-radius",
  attribute: "hkuiRadius",
  fallback: "m",
  label: "라운드",
  options: [
    { value: "none", label: "직각" },
    { value: "s", label: "작게" },
    { value: "m", label: "보통" },
    { value: "l", label: "둥글게" },
  ],
} as const;
