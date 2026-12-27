import { avatarInitials } from "@haekii-studio/ui/core/initials";
import type { Contract } from "@haekii-studio/ui/contract";
import { useEffect, useState, type HTMLAttributes, type ReactNode } from "react";

type AvatarContract = Contract["avatar"];

/** 아바타 속성. 이 인터페이스에 직접 적은 속성이 문서 속성 표가 된다. */
export interface AvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, "color" | "children"> {
  /** 사진 주소. 비우거나 불러오지 못하면 이니셜을 보인다 */
  src?: string;
  /** 사람이나 대상의 이름. 접근성 이름과 이니셜의 원천 */
  name?: string;
  /** 접근성 이름. 비우면 name을 쓰고, 빈 글자("")면 꾸밈으로 두어 읽지 않는다 */
  alt?: string;
  /** 사진 대신 보일 내용. 비우면 name에서 뽑은 이니셜 */
  fallback?: ReactNode;
  /**
   * 이니셜 바탕색
   * @default "neutral"
   */
  color?: AvatarContract["color"];
  /**
   * 크기
   * @default "m"
   */
  size?: AvatarContract["size"];
  /**
   * 모양
   * @default "circle"
   */
  shape?: AvatarContract["shape"];
  /** 이미지 표현 스타일. pixel을 주면 확대해도 픽셀 결을 유지한다 */
  art?: "3d" | "2d" | "pixel";
}

/** 사진 주소를 미리 불러 본 결과. 주소가 바뀌면 새 주소로 다시 불러 본다. */
function useImageLoaded(src: string | undefined) {
  const [result, setResult] = useState<{ src: string; loaded: boolean }>();
  useEffect(() => {
    if (!src) return;
    let active = true;
    const image = new Image();
    image.onload = () => active && setResult({ src, loaded: true });
    image.onerror = () => active && setResult({ src, loaded: false });
    image.src = src;
    return () => {
      active = false;
    };
  }, [src]);
  return Boolean(src && result?.src === src && result.loaded);
}

/**
 * 아바타. `<span class="hkui-avatar">`을 그린다. 사진을 다 불러오기 전과 불러오지 못했을 때는
 * 이니셜(.hkui-avatar-fallback)을 보이고, 그동안 겉 요소가 role="img"와 이름을 받는다.
 * 사진은 미리 불러 본 뒤 성공했을 때만 `<img>`로 그리고, 주소가 바뀌면 다시 이니셜부터 보인다.
 */
export function Avatar({
  src,
  name,
  alt,
  fallback,
  color,
  size,
  shape,
  art,
  className,
  ...rest
}: AvatarProps) {
  const label = alt ?? name ?? "";
  const decorative = alt === "";
  const loaded = useImageLoaded(src);
  return (
    <span
      {...rest}
      className={className ? `hkui-avatar ${className}` : "hkui-avatar"}
      data-color={color}
      data-size={size}
      data-shape={shape}
      data-art={art}
      role={loaded || decorative ? undefined : "img"}
      aria-label={loaded || decorative || !label ? undefined : label}
      aria-hidden={!loaded && decorative ? "true" : undefined}
    >
      {loaded ? (
        <img src={src} alt={label} />
      ) : (
        <span className="hkui-avatar-fallback" aria-hidden="true">
          {fallback ?? avatarInitials(name ?? alt)}
        </span>
      )}
    </span>
  );
}

/** 아바타 묶음 속성. */
export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** 무엇의 묶음인지(aria-label) */
  label: string;
  children?: ReactNode;
}

/** 아바타 묶음. role="group"인 `<div class="hkui-avatar-group">`에 아바타를 조금씩 겹쳐 놓는다. */
export function AvatarGroup({ label, className, children, ...rest }: AvatarGroupProps) {
  return (
    <div
      {...rest}
      className={className ? `hkui-avatar-group ${className}` : "hkui-avatar-group"}
      role="group"
      aria-label={label}
    >
      {children}
    </div>
  );
}
