// 미리보기에 놓인 아바타 예시를 구현마다 옮겨 쓸 코드로 바꾼다. 사진 주소는 짧은 예시 주소로 적는다.
import contract from "@haekii-studio/ui/contract";
import type { Values } from "../../model/sandbox";
import type { Impl } from "../../model/types";
import {
  AVATAR_BROKEN_PATH,
  AVATAR_GROUP_LABEL,
  AVATAR_PEOPLE,
  AVATAR_PHOTO_PATH,
  type AvatarValues,
} from "./sandbox";

const defaultOf = (name: "color" | "size" | "shape") => {
  const attribute = contract.avatar[name];
  return attribute.kind === "enum" ? attribute.default : null;
};

function avatar(item: AvatarValues, impl: Impl, spread: string | null, name: string) {
  const parts: string[] = [];
  if (item.photo) parts.push(`src="${item.broken ? AVATAR_BROKEN_PATH : AVATAR_PHOTO_PATH}"`);
  parts.push(`name="${name}"`);
  // 기본값은 적지 않는다. 다만 펼쳐 비교하는 축은 줄마다 차이가 보이도록 늘 적는다.
  for (const axis of ["color", "size", "shape"] as const) {
    if (axis === spread || item[axis] !== defaultOf(axis)) parts.push(`${axis}="${item[axis]}"`);
  }
  const attrs = parts.join(" ");
  if (impl === "react") return `<Avatar ${attrs} />`;
  return `<span hkuiAvatar ${attrs}></span>`;
}

function block(item: AvatarValues, impl: Impl, spread: string | null) {
  if (!item.group) return avatar(item, impl, spread, AVATAR_PEOPLE[0]);
  const members = AVATAR_PEOPLE.map(
    (name) => `  ${avatar({ ...item, photo: false }, impl, spread, name)}`,
  );
  const label = `label="${AVATAR_GROUP_LABEL}"`;
  if (impl === "react") return [`<AvatarGroup ${label}>`, ...members, `</AvatarGroup>`].join("\n");
  return [`<div hkuiAvatarGroup ${label}>`, ...members, `</div>`].join("\n");
}

export const avatarCode = (items: Values[], impl: Impl, spread: string | null) =>
  items.map((item) => block(item as unknown as AvatarValues, impl, spread)).join("\n");
