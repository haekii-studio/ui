import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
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
  typeof document !== "undefined" && document.documentElement.dataset.siteImpl === "angular"
    ? "angular"
    : "react";
const findCard = (slug: string) =>
  typeof document !== "undefined"
    ? document.querySelector<HTMLElement>(`[data-sandbox="${slug}"]`)
    : null;
const readStageImpl = (slug: string): Impl =>
  findCard(slug)?.querySelector<HTMLElement>("[data-example-stage]")?.dataset.stageImpl ===
  "angular"
    ? "angular"
    : "react";

const subscribeSiteImpl = (onChange: () => void) => {
  document.addEventListener("hkui:impl-change", onChange);
  return () => document.removeEventListener("hkui:impl-change", onChange);
};

/**
 * 컴포넌트 플레이그라운드의 React 무대.
 * SSR과 첫 hydration 결과를 동일하게 유지한 뒤 마운트 직후 실제 브라우저 상태를 맞춘다.
 * 장면 전환뿐 아니라 옵션 패널에서 값을 직접 바꾼 custom 장면도 hkui:sandbox-scene으로 받아 바로 그린다.
 */
export function ReactSandbox({ slug, scenes, icons, link, isCompare = false }: Props) {
  const firstSceneId = scenes[0]?.id;
  const [sceneId, setSceneId] = useState(firstSceneId);
  const [customScene, setCustomScene] = useState<Scene | null>(null);
  const [fadingOut, setFadingOut] = useState(false);

  const siteImpl = useSyncExternalStore(subscribeSiteImpl, readSiteImpl, () => "react" as Impl);
  const subscribeStageImpl = useCallback(
    (onChange: () => void) => {
      const handler = (event: Event) => {
        const detail = (event as CustomEvent<{ slug: string }>).detail;
        if (detail?.slug === slug) onChange();
      };
      document.addEventListener("hkui:sandbox-stage", handler);
      return () => document.removeEventListener("hkui:sandbox-stage", handler);
    },
    [slug],
  );
  const stageImpl = useSyncExternalStore(
    subscribeStageImpl,
    () => readStageImpl(slug),
    () => "react" as Impl,
  );

  useEffect(() => {
    let previousStage = readStageImpl(slug);
    let fadeTimer: number | undefined;
    let mounted = true;

    const initialCardScene = findCard(slug)?.dataset.scene;
    if (initialCardScene && initialCardScene !== firstSceneId) {
      queueMicrotask(() => {
        if (mounted) setSceneId(initialCardScene);
      });
    }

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
    const syncStage = (event: Event) => {
      const detail = (event as CustomEvent<{ slug: string; impl: Impl }>).detail;
      if (detail?.slug !== slug) return;
      clearTimeout(fadeTimer);
      const leaving = previousStage === "react" && detail.impl !== "react";
      previousStage = detail.impl;
      setFadingOut(leaving);
      if (leaving) fadeTimer = window.setTimeout(() => setFadingOut(false), FADE_OUT_MS);
    };

    document.addEventListener("hkui:sandbox-scene", syncScene);
    document.addEventListener("hkui:sandbox-stage", syncStage);
    return () => {
      mounted = false;
      clearTimeout(fadeTimer);
      document.removeEventListener("hkui:sandbox-scene", syncScene);
      document.removeEventListener("hkui:sandbox-stage", syncStage);
    };
  }, [slug, firstSceneId]);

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
      idPrefix={isCompare ? "compare-react" : "primary-react"}
      active={active}
      onReady={handleReady}
    />
  );
}
