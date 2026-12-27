import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { SANDBOXES, type Control, type Impl, type Values } from "@/entities/catalog/client";
import type { ExampleIcons } from "@/entities/catalog/react";
import { RADIUS } from "@/shared/config/radius";
import type { ApiTableData } from "../lib/api-data";
import { tokenizeMarkup } from "../lib/highlight-code";
import type { CutsceneDef } from "../lib/wireframe-scenes";
import { CutsceneThumb, WireframeStage } from "./wireframe-stage";

type StudioTab = "options" | "usage" | "code";

interface StudioGuideData {
  summary: string;
  whenToUse: readonly string[];
  whenNotToUse: readonly string[];
  alternatives: readonly { name: string; reason: string }[];
  accessibility: readonly string[];
  keyboard: readonly { keys: string; action: string }[];
}

interface ComponentStudioProps {
  slug: string;
  shortName: string;
  categoryLabel: string;
  guide: StudioGuideData;
  controls: readonly Control[];
  initialValues: Values;
  cutscenes: readonly CutsceneDef[];
  api: Record<Impl, ApiTableData>;
  icons: ExampleIcons;
  link: string;
}

const IMPL_KEY = "hkui-site-impl";
const IMPL_EVENT = "hkui:impl-change";
const APPEARANCE_EVENT = "hkui:appearance-change";

const readGlobalRadius = (): string => {
  if (typeof document === "undefined") return RADIUS.fallback;
  return document.documentElement.dataset[RADIUS.attribute] ?? RADIUS.fallback;
};

const subscribeAppearance = (onChange: () => void) => {
  document.addEventListener(APPEARANCE_EVENT, onChange);
  return () => document.removeEventListener(APPEARANCE_EVENT, onChange);
};

const readStoredImpl = (): Impl => {
  try {
    return localStorage.getItem(IMPL_KEY) === "angular" ? "angular" : "react";
  } catch {
    return "react";
  }
};

const subscribeImpl = (onChange: () => void) => {
  window.addEventListener("storage", onChange);
  document.addEventListener(IMPL_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    document.removeEventListener(IMPL_EVENT, onChange);
  };
};

const TABS: { id: StudioTab; label: string }[] = [
  { id: "options", label: "옵션" },
  { id: "usage", label: "쓰임" },
  { id: "code", label: "코드" },
];

const TAB_ICONS: Record<StudioTab, React.ReactNode> = {
  options: (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="4" y1="6" x2="20" y2="6" />
      <circle cx="9" cy="6" r="2" fill="var(--hkui-sys-color-surface-default)" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <circle cx="15" cy="12" r="2" fill="var(--hkui-sys-color-surface-default)" />
      <line x1="4" y1="18" x2="20" y2="18" />
      <circle cx="10" cy="18" r="2" fill="var(--hkui-sys-color-surface-default)" />
    </svg>
  ),
  usage: (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
    </svg>
  ),
  code: (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
    </svg>
  ),
};

const valuesEqual = (a: Values, b: Values): boolean => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    if (a[k] !== b[k]) return false;
  }
  return true;
};

/**
 * 컴포넌트 와이어프레임 스포트라이트 스튜디오.
 * - 데스크톱(>= 64rem): 상단 정렬 중앙 집중 클러스터(좌측 열린 와이어프레임 무대 + 우측 둥근 인스펙터 3탭)
 * - 모바일(< 64rem): 하단 고정 frost + raised 3탭 필 도크(옵션 · 쓰임 · 코드) + 바텀 시트
 */
export function ComponentStudio({
  slug,
  shortName,
  categoryLabel,
  guide,
  controls,
  initialValues,
  cutscenes,
  api,
  icons,
  link,
}: ComponentStudioProps) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [values, setValues] = useState<Values>(() => cutscenes[0]?.values ?? initialValues);
  const [activeTab, setActiveTab] = useState<StudioTab>("options");
  const [mobileSheet, setMobileSheet] = useState<StudioTab | null>(null);
  const impl = useSyncExternalStore(subscribeImpl, readStoredImpl, () => "react" as Impl);
  const globalRadius = useSyncExternalStore(
    subscribeAppearance,
    readGlobalRadius,
    () => RADIUS.fallback,
  );
  const [radiusOverride, setRadiusOverride] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const stageRadius = radiusOverride ?? globalRadius;
  const activeScene = cutscenes[sceneIdx] ?? cutscenes[0];

  useEffect(() => {
    const clearOverride = () => setRadiusOverride(null);
    document.addEventListener(APPEARANCE_EVENT, clearOverride);
    return () => document.removeEventListener(APPEARANCE_EVENT, clearOverride);
  }, []);

  useEffect(() => {
    if (!mobileSheet) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileSheet(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileSheet]);

  const selectCutscene = (idx: number) => {
    const next = cutscenes[idx];
    if (!next) return;
    setSceneIdx(idx);
    setValues(next.values);
  };

  const updateValue = (name: string, nextValue: string | boolean) => {
    setValues((prev) => ({ ...prev, [name]: nextValue }));
  };

  const resetValues = () => {
    setValues(activeScene?.values ?? initialValues);
    setRadiusOverride(null);
  };

  const isDirty = useMemo(
    () =>
      !valuesEqual(values, activeScene?.values ?? initialValues) ||
      (radiusOverride !== null && radiusOverride !== globalRadius),
    [values, activeScene, initialValues, radiusOverride, globalRadius],
  );

  const switchImpl = (next: Impl) => {
    try {
      localStorage.setItem(IMPL_KEY, next);
    } catch {
      // ignore
    }
    document.dispatchEvent(new CustomEvent(IMPL_EVENT));
  };

  const codeSource = useMemo(() => {
    const entry = SANDBOXES[slug as keyof typeof SANDBOXES];
    if (!entry) return "";
    try {
      return entry.code([values], impl, null).trim();
    } catch {
      return "";
    }
  }, [slug, values, impl]);

  const tokens = useMemo(() => tokenizeMarkup(codeSource), [codeSource]);

  const copyCode = async () => {
    if (!codeSource) return;
    try {
      await navigator.clipboard.writeText(codeSource);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore
    }
  };

  const enumControls = useMemo(
    () => controls.filter((c): c is Extract<Control, { kind: "enum" }> => c.kind === "enum"),
    [controls],
  );
  const flagControls = useMemo(
    () => controls.filter((c): c is Extract<Control, { kind: "flag" }> => c.kind === "flag"),
    [controls],
  );
  const textControls = useMemo(
    () => controls.filter((c): c is Extract<Control, { kind: "text" }> => c.kind === "text"),
    [controls],
  );

  const currentApi = api[impl];

  const COLOR_SWATCH_TOKENS: Record<string, string> = {
    neutral: "var(--hkui-sys-color-neutral-fill-loud)",
    brand: "var(--hkui-sys-color-brand-fill-loud)",
    info: "var(--hkui-sys-color-info-fill-loud)",
    success: "var(--hkui-sys-color-success-fill-loud)",
    warning: "var(--hkui-sys-color-warning-fill-loud)",
    danger: "var(--hkui-sys-color-danger-fill-loud)",
  };

  const CORE_STATE_FLAGS = new Set([
    "loading",
    "disabled",
    "invalid",
    "readOnly",
    "checked",
    "indeterminate",
    "open",
    "streaming",
  ]);

  const canRenderSegment = (ctrl: Extract<Control, { kind: "enum" }>) => {
    if (ctrl.options.length < 2 || ctrl.options.length > 5) return false;
    return ctrl.options.every((opt) => {
      const short = opt.label === "테마 기본" ? "기본" : opt.label;
      return short.length <= 5;
    });
  };

  const renderPanelContent = (tab: StudioTab) => {
    if (tab === "options") {
      const stateFlags = flagControls.filter((c) => CORE_STATE_FLAGS.has(c.name));
      const extraFlags = flagControls.filter((c) => !CORE_STATE_FLAGS.has(c.name));
      const hasMoreDetails = extraFlags.length > 0 || textControls.length > 0;

      return (
        <div className="cs-opt-list">
          <div className="cs-prop-row" role="group" aria-label={RADIUS.label}>
            <div className="cs-prop-meta">
              <span className="cs-opt-label">{RADIUS.label}</span>
              <code className="cs-opt-prop">radius</code>
            </div>
            <div className="cs-seg-track">
              {RADIUS.options.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className="cs-seg-btn"
                  aria-pressed={stageRadius === opt.value}
                  onClick={() => setRadiusOverride(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {controls.length === 0 && (
            <p className="cs-empty-opt">조절 가능한 컴포넌트 옵션이 없습니다.</p>
          )}

          {enumControls.map((ctrl) => {
            const currentVal = values[ctrl.name] ?? ctrl.default;
            const isColorSwatches =
              ctrl.name === "color" &&
              ctrl.options.length > 0 &&
              ctrl.options.every((o) => o.value in COLOR_SWATCH_TOKENS);
            const useSegment = !isColorSwatches && canRenderSegment(ctrl);

            return (
              <div className="cs-prop-row" key={ctrl.name} role="group" aria-label={ctrl.label}>
                <div className="cs-prop-meta">
                  <span className="cs-opt-label">{ctrl.label}</span>
                  {ctrl.prop && <code className="cs-opt-prop">{ctrl.prop}</code>}
                </div>

                {isColorSwatches ? (
                  <div className="cs-color-swatches">
                    {ctrl.options.map((opt) => {
                      const active = currentVal === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          className="cs-swatch-btn"
                          style={{ background: COLOR_SWATCH_TOKENS[opt.value] }}
                          aria-label={opt.label}
                          title={opt.label}
                          aria-pressed={active}
                          onClick={() => updateValue(ctrl.name, opt.value)}
                        />
                      );
                    })}
                  </div>
                ) : useSegment ? (
                  <div className="cs-seg-track">
                    {ctrl.options.map((opt) => {
                      const active = currentVal === opt.value;
                      const label = opt.label === "테마 기본" ? "기본" : opt.label;
                      return (
                        <button
                          key={opt.value || "__default__"}
                          type="button"
                          className="cs-seg-btn"
                          aria-pressed={active}
                          onClick={() => updateValue(ctrl.name, opt.value)}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="cs-opt-pills">
                    {ctrl.options.map((opt) => {
                      const active = currentVal === opt.value;
                      return (
                        <button
                          key={opt.value || "__default__"}
                          type="button"
                          className="cs-pill-btn"
                          aria-pressed={active}
                          onClick={() => updateValue(ctrl.name, opt.value)}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

          {(stateFlags.length > 0 || isDirty) && (
            <div className="cs-state-bar">
              <div className="cs-state-chips">
                {stateFlags.map((ctrl) => {
                  const active = Boolean(values[ctrl.name]);
                  return (
                    <button
                      key={ctrl.name}
                      type="button"
                      className="cs-state-chip"
                      aria-pressed={active}
                      onClick={() => updateValue(ctrl.name, !active)}
                    >
                      {ctrl.label}
                    </button>
                  );
                })}
              </div>
              {isDirty && (
                <button type="button" className="cs-reset-mini" onClick={resetValues}>
                  초기화
                </button>
              )}
            </div>
          )}

          {hasMoreDetails && (
            <details className="cs-more-details">
              <summary className="cs-more-summary">
                <span>세부 옵션</span>
                <span className="cs-more-count">{extraFlags.length + textControls.length}</span>
              </summary>
              <div className="cs-more-body">
                {extraFlags.length > 0 && (
                  <div className="cs-flag-list">
                    {extraFlags.map((ctrl) => (
                      <label className="cs-flag-row" key={ctrl.name}>
                        <span className="cs-flag-meta">
                          <span className="cs-opt-label">{ctrl.label}</span>
                          {ctrl.prop && <code className="cs-opt-prop">{ctrl.prop}</code>}
                        </span>
                        <input
                          type="checkbox"
                          role="switch"
                          className="hkui-switch"
                          data-size="xs"
                          checked={Boolean(values[ctrl.name])}
                          onChange={(e) => updateValue(ctrl.name, e.target.checked)}
                        />
                      </label>
                    ))}
                  </div>
                )}

                {textControls.length > 0 && (
                  <div className="cs-text-list">
                    {textControls.map((ctrl) => (
                      <label className="cs-text-row" key={ctrl.name}>
                        <span className="cs-opt-label">{ctrl.label}</span>
                        <input
                          type="text"
                          className="hkui-text-field cs-text-input"
                          data-size="xs"
                          value={String(values[ctrl.name] ?? "")}
                          autoComplete="off"
                          onChange={(e) => updateValue(ctrl.name, e.target.value)}
                        />
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </details>
          )}
        </div>
      );
    }

    if (tab === "usage") {
      return (
        <div className="cs-usage-body">
          <p className="cs-usage-summary">{guide.summary}</p>

          <div className="cs-usage-block">
            <h3>
              <span className="cs-dot cs-dot-ok" aria-hidden="true" />쓸 때
            </h3>
            <ul>
              {guide.whenToUse.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>

          <div className="cs-usage-block">
            <h3>
              <span className="cs-dot cs-dot-no" aria-hidden="true" />
              피할 때
            </h3>
            <ul>
              {guide.whenNotToUse.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>

          {guide.alternatives.length > 0 && (
            <div className="cs-usage-block">
              <h3>대신 쓸 것</h3>
              <dl className="cs-alt-list">
                {guide.alternatives.map((alt, i) => (
                  <div className="cs-alt-item" key={i}>
                    <dt>{alt.name}</dt>
                    <dd>{alt.reason}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {guide.accessibility.length > 0 && (
            <div className="cs-usage-block">
              <h3>접근성</h3>
              <ul>
                {guide.accessibility.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
          )}

          {guide.keyboard.length > 0 && (
            <div className="cs-usage-block">
              <h3>키보드</h3>
              <dl className="cs-kbd-list">
                {guide.keyboard.map((row, i) => (
                  <div className="cs-kbd-row" key={i}>
                    <dt>
                      {row.keys.split(" · ").map((k, ki) => (
                        <kbd key={ki}>{k}</kbd>
                      ))}
                    </dt>
                    <dd>{row.action}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="cs-code-body">
        <div className="cs-code-bar">
          <div className="cs-impl-seg" role="group" aria-label="프레임워크 선택">
            <button
              type="button"
              className="cs-impl-btn"
              aria-pressed={impl === "react"}
              onClick={() => switchImpl("react")}
            >
              React
            </button>
            <button
              type="button"
              className="cs-impl-btn"
              aria-pressed={impl === "angular"}
              onClick={() => switchImpl("angular")}
            >
              Angular
            </button>
          </div>
          <button type="button" className="cs-copy-btn" onClick={copyCode}>
            {copied ? "복사됨" : "복사"}
          </button>
        </div>

        <pre className="cs-code-pre">
          <code>
            {tokens.map((tok, i) =>
              tok.kind === "plain" ? (
                tok.text
              ) : (
                <span key={i} className={`tok-${tok.kind}`}>
                  {tok.text}
                </span>
              ),
            )}
          </code>
        </pre>

        <div className="cs-api-compact">
          <div className="cs-api-head">
            <code>{currentApi.ident}</code>
            <span>{currentApi.props.length}개 속성</span>
          </div>
          <ul className="cs-api-list">
            {currentApi.props.map((prop) => (
              <li className="cs-api-item" key={prop.name}>
                <div className="cs-api-item-top">
                  <code className="cs-api-name">{prop.name}</code>
                  {prop.defaultValue && <code className="cs-api-default">{prop.defaultValue}</code>}
                </div>
                {prop.type && <code className="cs-api-type">{prop.type}</code>}
                {prop.description && <p className="cs-api-desc">{prop.description}</p>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  };

  return (
    <div className="cs-studio" data-studio-slug={slug}>
      {/* 좌측: 컨텍스트 헤더 + 열린 와이어프레임 무대 + 컷신 썸네일 바 */}
      <div className="cs-stage-col">
        <div className="cs-stage-head">
          <div className="cs-title-group">
            <button
              type="button"
              className="cs-switcher"
              data-launcher-open
              aria-label={`${shortName} — 다른 컴포넌트로 이동 (⌘K)`}
              title="다른 컴포넌트로 이동 (⌘K)"
            >
              <h1>{shortName}</h1>
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            <span className="cs-category">{categoryLabel}</span>
          </div>

          {isDirty && (
            <button type="button" className="cs-reset-inline" onClick={resetValues}>
              초기화
            </button>
          )}
        </div>

        <WireframeStage
          slug={slug}
          archetype={activeScene?.archetype ?? "form-panel"}
          radius={stageRadius}
          values={values}
          icons={icons}
          link={link}
          cutsceneIndex={sceneIdx}
          cutsceneTotal={cutscenes.length}
        />

        {cutscenes.length > 1 && (
          <div className="cs-cutscenes" role="group" aria-label="맥락 장면 전환">
            {cutscenes.map((scene, idx) => (
              <button
                key={scene.id}
                type="button"
                className="cs-cutscene-btn"
                aria-pressed={idx === sceneIdx}
                onClick={() => selectCutscene(idx)}
              >
                <CutsceneThumb kind={scene.thumb} />
                <span className="cs-cutscene-label">{scene.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 우측: 데스크톱 둥근 인스펙터 박스 (옵션 · 쓰임 · 코드) */}
      <aside className="cs-inspector" aria-label={`${shortName} 인스펙터`}>
        <div className="cs-inspector-tabs" role="tablist" aria-label="인스펙터 탭">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              className="cs-inspector-tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="cs-inspector-body" role="tabpanel">
          {renderPanelContent(activeTab)}
        </div>
      </aside>

      {/* 모바일: 하단 고정 frost + raised 3탭 필 도크 (옵션 · 쓰임 · 코드 — 라이트 탭 없음) */}
      <nav className="cs-mobile-dock" aria-label="컴포넌트 패널">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className="cs-dock-tab"
            aria-pressed={mobileSheet === tab.id}
            onClick={() => setMobileSheet((prev) => (prev === tab.id ? null : tab.id))}
          >
            <span className="cs-dock-icon">{TAB_ICONS[tab.id]}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* 모바일: 선택 탭 바텀 시트 */}
      {mobileSheet && (
        <div className="cs-sheet-backdrop" onClick={() => setMobileSheet(null)}>
          <div
            className="cs-sheet"
            role="dialog"
            aria-label={`${shortName} ${TABS.find((t) => t.id === mobileSheet)?.label ?? ""}`}
            onClick={(e) => e.stopPropagation()}
          >
            <span className="cs-sheet-handle" aria-hidden="true" />
            <div className="cs-sheet-head">
              <strong>{TABS.find((t) => t.id === mobileSheet)?.label}</strong>
              <button
                type="button"
                className="cs-sheet-close"
                aria-label="시트 닫기"
                onClick={() => setMobileSheet(null)}
              >
                ×
              </button>
            </div>
            <div className="cs-sheet-body">{renderPanelContent(mobileSheet)}</div>
          </div>
        </div>
      )}
    </div>
  );
}
