import { ToastProvider } from "@haekii-studio/ui-react";
import type { ReactNode } from "react";
import type { Values } from "@/entities/catalog/client";
import { RENDERERS, type ExampleIcons } from "@/entities/catalog/react";
import type { CutsceneDef, WireframeArchetype } from "../lib/wireframe-scenes";

interface WireframeStageProps {
  slug: string;
  archetype: WireframeArchetype;
  radius: string;
  values: Values;
  icons: ExampleIcons;
  link: string;
  cutsceneIndex: number;
  cutsceneTotal: number;
}

const SIZE_HEIGHTS = new Set(["xs", "s", "m", "l", "xl"]);

const resolveSize = (values: Values): string => {
  const s = values.size;
  return typeof s === "string" && SIZE_HEIGHTS.has(s) ? s : "m";
};

/**
 * 와이어프레임 맥락 스포트라이트 무대.
 * 핵심 불변 규칙:
 *  - 라이브 컴포넌트는 절대 position: absolute로 띄우지 않고, 항상 이웃 고스트 요소와 같은 flex/grid 행에 in-flow 배치한다.
 *  - 방사형 페이드 베일(.wf-fade-veil)이 z-10으로 주변 2px 와이어프레임 선을 배경색으로 자연스럽게 지우고,
 *    오직 .wf-live-slot(z-20)만 선명하게 위로 올라온다.
 */
export function WireframeStage({
  slug,
  archetype,
  radius,
  values,
  icons,
  link,
  cutsceneIndex,
  cutsceneTotal,
}: WireframeStageProps) {
  const render = RENDERERS[slug];
  const rawNode: ReactNode = render
    ? render(values, { prefix: `studio-${slug}`, icons, link })
    : null;
  const liveNode = slug === "toast" ? <ToastProvider>{rawNode}</ToastProvider> : rawNode;
  const size = resolveSize(values);

  const counter = `${String(cutsceneIndex + 1).padStart(2, "0")} / ${String(cutsceneTotal).padStart(2, "0")}`;

  const preventPreviewNavigation = (event: React.MouseEvent<HTMLDivElement>) => {
    if ((event.target as Element | null)?.closest("a[href]")) {
      event.preventDefault();
    }
  };

  return (
    <div
      className="wf-stage"
      data-archetype={archetype}
      data-live-size={size}
      data-hkui-radius={radius}
      onClickCapture={preventPreviewNavigation}
    >
      {cutsceneTotal > 1 && (
        <div className="wf-stage-meta" aria-hidden="true">
          <span>{counter}</span>
        </div>
      )}

      <div className="wf-canvas">
        <div className="wf-frame" data-archetype={archetype}>
          {archetype === "modal-footer" && (
            <div className="wf-modal">
              <div className="wf-modal-head" aria-hidden="true">
                <span className="wf-bar wf-bar-title" />
                <span className="wf-circle wf-circle-sm" />
              </div>
              <div className="wf-divider" aria-hidden="true" />
              <div className="wf-modal-body" aria-hidden="true">
                <div className="wf-field-group">
                  <span className="wf-bar wf-bar-label" />
                  <span className="wf-input-ghost" />
                </div>
                <div className="wf-field-group">
                  <span className="wf-bar wf-bar-label wf-w-30" />
                  <span className="wf-input-ghost" />
                </div>
              </div>
              <div className="wf-modal-footer">
                <span className="wf-btn-ghost" aria-hidden="true" />
                <div className="wf-live-slot">{liveNode}</div>
              </div>
            </div>
          )}

          {archetype === "form-panel" && (
            <div className="wf-form">
              <div className="wf-form-head" aria-hidden="true">
                <span className="wf-bar wf-bar-title wf-w-45" />
                <span className="wf-bar wf-bar-sub wf-w-70" />
              </div>
              <div className="wf-field-group" aria-hidden="true">
                <span className="wf-bar wf-bar-label wf-w-25" />
                <span className="wf-input-ghost" />
              </div>
              <div className="wf-form-live-row">
                <div className="wf-live-slot wf-live-fluid">{liveNode}</div>
              </div>
              <div className="wf-form-foot" aria-hidden="true">
                <span className="wf-bar wf-bar-sub wf-w-35" />
                <span className="wf-btn-ghost wf-btn-ghost-wide" />
              </div>
            </div>
          )}

          {archetype === "toolbar-header" && (
            <div className="wf-workspace">
              <div className="wf-toolbar">
                <span className="wf-bar wf-bar-title wf-w-30" aria-hidden="true" />
                <div className="wf-toolbar-actions">
                  <span className="wf-btn-ghost wf-btn-ghost-sm" aria-hidden="true" />
                  <div className="wf-live-slot">{liveNode}</div>
                </div>
              </div>
              <div className="wf-divider" aria-hidden="true" />
              <div className="wf-content-blocks" aria-hidden="true">
                <span className="wf-block wf-block-row" />
                <span className="wf-block wf-block-row" />
                <span className="wf-block wf-block-row wf-w-75" />
              </div>
            </div>
          )}

          {archetype === "list-card" && (
            <div className="wf-list">
              <div className="wf-list-row" aria-hidden="true">
                <span className="wf-circle" />
                <div className="wf-list-lines">
                  <span className="wf-bar wf-bar-label wf-w-45" />
                  <span className="wf-bar wf-bar-sub wf-w-70" />
                </div>
                <span className="wf-pill-ghost" />
              </div>
              <div className="wf-divider" aria-hidden="true" />
              <div className="wf-list-row wf-list-row-live">
                <div className="wf-live-slot wf-live-fluid">{liveNode}</div>
              </div>
              <div className="wf-divider" aria-hidden="true" />
              <div className="wf-list-row" aria-hidden="true">
                <span className="wf-circle" />
                <div className="wf-list-lines">
                  <span className="wf-bar wf-bar-label wf-w-35" />
                  <span className="wf-bar wf-bar-sub wf-w-55" />
                </div>
                <span className="wf-pill-ghost" />
              </div>
            </div>
          )}

          {archetype === "app-frame" && (
            <div className="wf-app">
              <div className="wf-app-rail" aria-hidden="true">
                <span className="wf-circle wf-circle-sm" />
                <span className="wf-bar wf-bar-sub wf-w-80" />
                <span className="wf-bar wf-bar-sub wf-w-65" />
                <span className="wf-bar wf-bar-sub wf-w-75" />
              </div>
              <div className="wf-app-main">
                <div className="wf-app-topbar" aria-hidden="true">
                  <span className="wf-bar wf-bar-label wf-w-35" />
                  <span className="wf-pill-ghost" />
                </div>
                <div className="wf-app-body">
                  <div className="wf-live-slot wf-live-fluid">{liveNode}</div>
                </div>
              </div>
            </div>
          )}

          {archetype === "chat-workspace" && (
            <div className="wf-chat">
              <div className="wf-chat-msg" aria-hidden="true">
                <span className="wf-circle wf-circle-sm" />
                <div className="wf-chat-lines">
                  <span className="wf-bar wf-bar-label wf-w-65" />
                  <span className="wf-bar wf-bar-sub wf-w-45" />
                </div>
              </div>
              <div className="wf-chat-live">
                <div className="wf-live-slot wf-live-fluid">{liveNode}</div>
              </div>
              <div className="wf-chat-composer-ghost" aria-hidden="true">
                <span className="wf-bar wf-bar-sub wf-w-50" />
                <span className="wf-circle wf-circle-sm" />
              </div>
            </div>
          )}

          {/* 주변 와이어프레임을 배경색으로 서서히 사라지게 하는 방사형 페이드 베일 */}
          <div className="wf-fade-veil" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

interface CutsceneThumbProps {
  kind: CutsceneDef["thumb"];
}

export function CutsceneThumb({ kind }: CutsceneThumbProps) {
  return (
    <span className="wf-thumb-art" data-kind={kind} aria-hidden="true">
      {kind === "modal" && (
        <>
          <i className="t-line t-top" />
          <i className="t-box" />
          <i className="t-dot-pair">
            <b />
            <b className="solid" />
          </i>
        </>
      )}
      {kind === "form" && (
        <>
          <i className="t-line t-short" />
          <i className="t-field solid-outline" />
          <i className="t-btn" />
        </>
      )}
      {kind === "toolbar" && (
        <>
          <i className="t-bar">
            <b className="line" />
            <b className="solid" />
          </i>
          <i className="t-line" />
          <i className="t-line t-short" />
        </>
      )}
      {kind === "danger" && (
        <>
          <i className="t-line t-top" />
          <i className="t-line t-short" />
          <i className="t-dot-pair">
            <b />
            <b className="danger" />
          </i>
        </>
      )}
      {kind === "list" && (
        <>
          <i className="t-line" />
          <i className="t-field solid-outline" />
          <i className="t-line t-short" />
        </>
      )}
      {kind === "app" && (
        <i className="t-split">
          <b className="rail" />
          <b className="solid-card" />
        </i>
      )}
      {kind === "chat" && (
        <>
          <i className="t-line t-short" />
          <i className="t-field solid-outline" />
          <i className="t-line" />
        </>
      )}
    </span>
  );
}
