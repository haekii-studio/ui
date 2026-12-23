import { useCallback, useEffect, useState } from "react";
import type { Impl, StageDivided, StageItem } from "@/entities/catalog/client";
import type { ExampleIcons } from "@/entities/catalog/react";
import { ReactExample } from "./react-example";

interface Scene {
  id: string;
  items: StageItem[];
  fill?: boolean;
  divided?: StageDivided;
}

interface CustomSceneDetail {
  items: StageItem[];
  fill?: boolean;
  divided?: StageDivided;
}

interface Props {
  slug: string;
  scenes: Scene[];
  icons: ExampleIcons;
  link: string;
  /** 비교 열에 나란히 렌더링할 때 true. 대표 열의 준비 상태 속성을 덮어쓰지 않는다. */
  isCompare?: boolean;
}

/** 무대가 다른 구현으로 넘어간 뒤 React 무대를 남겨 두는 시간. 겹침 전환(170ms)이 끝날 만큼 둔다. */
const FADE_OUT_MS = 200;

const readSiteImpl = (): Impl =>
  document.documentElement.dataset.siteImpl === "angular" ? "angular" : "react";
const findCard = (slug: string) => document.querySelector<HTMLElement>(`[data-sandbox="${slug}"]`);
const readStageImpl = (slug: string): Impl =>
  findCard(slug)?.querySelector<HTMLElement>("[data-example-stage]")?.dataset.stageImpl ===
  "angular"
    ? "angular"
    : "react";

/**
 * 컴포넌트 플레이그라운드의 React 무대.
 * 장면 전환뿐 아니라 옵션 패널에서 값을 직접 바꾼 custom 장면도 hkui:sandbox-scene으로 받아 바로 그린다.
 */
export function ReactSandbox({ slug, scenes, icons, link, isCompare = false }: Props) {
  const [sceneId, setSceneId] = useState(() => findCard(slug)?.dataset.scene ?? scenes[0]?.id);
  const [customScene, setCustomScene] = useState<Scene | null>(null);
  const [siteImpl, setSiteImpl] = useState(readSiteImpl);
  const [stageImpl, setStageImpl] = useState(() => readStageImpl(slug));
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    let previousStage = readStageImpl(slug);
    let fadeTimer: number | undefined;

    const syncScene = (event: Event) => {
      const detail = (
        event as CustomEvent<{ slug: string; scene: string; custom?: CustomSceneDetail }>
      ).detail;
      if (detail?.slug !== slug) return;
      if (detail.custom) {
        setCustomScene({
          id: detail.scene,
          items: detail.custom.items,
          fill: detail.custom.fill,
          divided: detail.custom.divided,
        });
        setSceneId(detail.scene);
      } else {
        setCustomScene(null);
        setSceneId(detail.scene);
      }
    };
    const syncImpl = () => setSiteImpl(readSiteImpl());
    const syncStage = (event: Event) => {
      const detail = (event as CustomEvent<{ slug: string; impl: Impl }>).detail;
      if (detail?.slug !== slug) return;
      clearTimeout(fadeTimer);
      const leaving = previousStage === "react" && detail.impl !== "react";
      previousStage = detail.impl;
      setStageImpl(detail.impl);
      setFadingOut(leaving);
      if (leaving) fadeTimer = window.setTimeout(() => setFadingOut(false), FADE_OUT_MS);
    };

    document.addEventListener("hkui:sandbox-scene", syncScene);
    document.addEventListener("hkui:impl-change", syncImpl);
    document.addEventListener("hkui:sandbox-stage", syncStage);
    return () => {
      clearTimeout(fadeTimer);
      document.removeEventListener("hkui:sandbox-scene", syncScene);
      document.removeEventListener("hkui:impl-change", syncImpl);
      document.removeEventListener("hkui:sandbox-stage", syncStage);
    };
  }, [slug]);

  const active = siteImpl === "react" || stageImpl === "react" || fadingOut;
  const scene =
    customScene && customScene.id === sceneId
      ? customScene
      : (scenes.find((item) => item.id === sceneId) ?? scenes[0]);

  useEffect(() => {
    if (isCompare || active) return;
    const card = findCard(slug);
    if (card) delete card.dataset.reactScene;
  }, [active, isCompare, slug]);

  const sceneIdForReady = scene?.id;
  const handleReady = useCallback(() => {
    if (isCompare || !sceneIdForReady) return;
    const card = findCard(slug);
    if (card) card.dataset.reactScene = sceneIdForReady;
    if (readSiteImpl() !== "react") return;
    document.dispatchEvent(
      new CustomEvent("hkui:react-ready", { detail: { slug, scene: sceneIdForReady } }),
    );
  }, [isCompare, slug, sceneIdForReady]);

  if (!scene) return null;

  return (
    <ReactExample
      key={scene.id}
      slug={slug}
      sectionId={scene.id}
      items={scene.items}
      fill={scene.fill}
      divided={scene.divided}
      icons={icons}
      link={link}
      active={active}
      onReady={handleReady}
    />
  );
}
