// 여러 컴포넌트가 같은 이름과 값으로 쓰는 공용 속성의 화면 이름표. 작업대가 contractControls에 넘긴다.
// 컴포넌트마다 받는 값이 다를 수 있으나 값 이름은 같으므로, 쓰지 않는 값은 그대로 무시된다.

export const COLOR_LABEL = {
  label: "색",
  values: {
    neutral: "중립",
    brand: "브랜드",
    info: "정보",
    success: "성공",
    warning: "경고",
    danger: "위험",
  },
};

export const VARIANT_LABEL = {
  label: "스타일",
  values: {
    accent: "진한 채움",
    filled: "연한 채움",
    outlined: "테두리",
    "filled-outlined": "연한 채움 + 테두리",
    plain: "플레인",
  },
};

export const SIZE_LABEL = {
  label: "크기",
  values: { xs: "XS", s: "S", m: "M", l: "L", xl: "XL" },
};

export const MATERIAL_LABEL = {
  label: "재질",
  values: { solid: "솔리드", frost: "프로스트", glass: "글래스" },
};

export const DEPTH_LABEL = {
  label: "입체감",
  values: { flat: "면", raised: "입체" },
};

export const PRESENTATION_LABEL = {
  label: "표시 방식",
  values: { auto: "자동", popover: "팝오버", sheet: "시트" },
};
