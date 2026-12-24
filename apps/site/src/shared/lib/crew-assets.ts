// @haekii-studio/ui/assets/crews 아래 3D WebP 24장(아바타 10장 + 씬 14장)을 사이트 번들러 주소로 푼다.
// 실제로 쓰는 파일만 빌드 결과에 실린다(eager로 주소 글자만 묶는다).
import {
  avatar3dRelativePath,
  type AvatarCrew,
  type CrewMemberSlug,
} from "@haekii-studio/ui/assets/avatars";
import {
  scene3dRelativePath,
  type SceneCrew,
  type SceneKind,
} from "@haekii-studio/ui/assets/empty-state";

const ROOT = "/node_modules/@haekii-studio/ui/assets/crews/";
const URLS = import.meta.glob<string>("/node_modules/@haekii-studio/ui/assets/crews/**/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

/** `assets/crews/` 아래 상대 경로의 사이트 주소. 없는 그림이면 빌드를 멈춘다. */
export function crewAssetUrl(path: string): string {
  const url = URLS[`${ROOT}${path}`];
  if (!url) throw new Error(`크루 이미지 자산이 없습니다: ${path}`);
  return url;
}

/** 3D 아바타 WebP의 사이트 주소. */
export const crewAvatar3dUrl = (crew: AvatarCrew, slug: CrewMemberSlug) =>
  crewAssetUrl(avatar3dRelativePath(crew, slug));

/** 3D 상태 일러스트(Scenes) WebP의 사이트 주소. */
export const crewScene3dUrl = (crew: SceneCrew, kind: SceneKind) =>
  crewAssetUrl(scene3dRelativePath(crew, kind));
