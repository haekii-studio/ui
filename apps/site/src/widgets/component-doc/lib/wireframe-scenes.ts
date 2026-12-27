// 38종 컴포넌트의 와이어프레임 아키타입 매핑 및 컷신 정의 생성.
import { defaultValues, type SandboxSpec, type Values } from "@/entities/catalog/client";

export type WireframeArchetype =
  "modal-footer" | "form-panel" | "toolbar-header" | "list-card" | "app-frame" | "chat-workspace";

export interface CutsceneDef {
  id: string;
  label: string;
  archetype: WireframeArchetype;
  values: Values;
  thumb: "modal" | "form" | "toolbar" | "danger" | "list" | "app" | "chat";
}

const ARCHETYPE_BY_SLUG: Record<string, WireframeArchetype> = {
  // 모달 푸터
  button: "modal-footer",
  "modal-dialog": "modal-footer",
  "alert-dialog": "modal-footer",
  // 폼 패널
  "text-field": "form-panel",
  textarea: "form-panel",
  select: "form-panel",
  combobox: "form-panel",
  "date-picker": "form-panel",
  "time-picker": "form-panel",
  field: "form-panel",
  checkbox: "form-panel",
  switch: "form-panel",
  "radio-group": "form-panel",
  // 툴바 헤더
  "segmented-control": "toolbar-header",
  "dropdown-menu": "toolbar-header",
  tabs: "toolbar-header",
  breadcrumb: "toolbar-header",
  popover: "toolbar-header",
  tooltip: "toolbar-header",
  badge: "toolbar-header",
  // 문서·카드·데이터 행
  card: "list-card",
  avatar: "list-card",
  divider: "list-card",
  table: "list-card",
  skeleton: "list-card",
  spinner: "list-card",
  "progress-bar": "list-card",
  "empty-state": "list-card",
  // 앱 프레임
  "sidebar-navigation": "app-frame",
  drawer: "app-frame",
  "bottom-sheet": "app-frame",
  "page-progress": "app-frame",
  toast: "app-frame",
  // 대화·작업 워크스페이스
  "chat-thread": "chat-workspace",
  "chat-message": "chat-workspace",
  "chat-composer": "chat-workspace",
  "work-log": "chat-workspace",
  callout: "chat-workspace",
};

const thumbForArchetype = (archetype: WireframeArchetype): CutsceneDef["thumb"] => {
  switch (archetype) {
    case "modal-footer":
      return "modal";
    case "form-panel":
      return "form";
    case "toolbar-header":
      return "toolbar";
    case "list-card":
      return "list";
    case "app-frame":
      return "app";
    case "chat-workspace":
      return "chat";
  }
};

// Stitch V4/V5에서 확정된 핵심 4종 전용 4컷신 프리셋.
const CURATED_CUTSCENES: Partial<
  Record<
    string,
    Array<{
      id: string;
      label: string;
      archetype: WireframeArchetype;
      thumb: CutsceneDef["thumb"];
      overrides: Values;
    }>
  >
> = {
  button: [
    {
      id: "modal",
      label: "모달",
      archetype: "modal-footer",
      thumb: "modal",
      overrides: { color: "neutral", variant: "accent", text: "저장" },
    },
    {
      id: "form",
      label: "폼",
      archetype: "form-panel",
      thumb: "form",
      overrides: { color: "brand", variant: "accent", text: "변경 적용" },
    },
    {
      id: "toolbar",
      label: "툴바",
      archetype: "toolbar-header",
      thumb: "toolbar",
      overrides: { color: "neutral", variant: "outlined", icon: true, text: "새 문서" },
    },
    {
      id: "danger",
      label: "삭제",
      archetype: "modal-footer",
      thumb: "danger",
      overrides: { color: "danger", variant: "accent", text: "삭제" },
    },
  ],
  "text-field": [
    {
      id: "form",
      label: "폼",
      archetype: "form-panel",
      thumb: "form",
      overrides: { value: "", invalid: false, disabled: false },
    },
    {
      id: "filled",
      label: "입력됨",
      archetype: "toolbar-header",
      thumb: "toolbar",
      overrides: { value: "주간 프로젝트 회의록", invalid: false, disabled: false },
    },
    {
      id: "invalid",
      label: "오류",
      archetype: "form-panel",
      thumb: "danger",
      overrides: { value: "회의록!!", invalid: true, disabled: false },
    },
    {
      id: "disabled",
      label: "비활성",
      archetype: "list-card",
      thumb: "list",
      overrides: { value: "수정 잠김", invalid: false, disabled: true },
    },
  ],
  "segmented-control": [
    {
      id: "toolbar",
      label: "툴바",
      archetype: "toolbar-header",
      thumb: "toolbar",
      overrides: { disabled: false, fullWidth: false },
    },
    {
      id: "period",
      label: "기간",
      archetype: "list-card",
      thumb: "list",
      overrides: { set: "period", disabled: false, fullWidth: false },
    },
    {
      id: "full",
      label: "전체폭",
      archetype: "form-panel",
      thumb: "form",
      overrides: { fullWidth: true, disabled: false },
    },
    {
      id: "disabled",
      label: "비활성",
      archetype: "toolbar-header",
      thumb: "modal",
      overrides: { disabled: true, fullWidth: false },
    },
  ],
  "dropdown-menu": [
    {
      id: "row",
      label: "문서행",
      archetype: "list-card",
      thumb: "list",
      overrides: { variant: "outlined" },
    },
    {
      id: "header",
      label: "헤더",
      archetype: "toolbar-header",
      thumb: "toolbar",
      overrides: { variant: "filled" },
    },
    {
      id: "card",
      label: "카드",
      archetype: "form-panel",
      thumb: "form",
      overrides: { variant: "accent" },
    },
    {
      id: "subtle",
      label: "보조",
      archetype: "modal-footer",
      thumb: "modal",
      overrides: { variant: "plain" },
    },
  ],
};

// 값 자체가 존재하는지 확인해 잘못된 키를 덮어쓰지 않는다.
const safeOverlay = (base: Values, overrides: Values): Values => {
  const next: Values = { ...base };
  for (const [key, val] of Object.entries(overrides)) {
    if (key in base) next[key] = val;
  }
  return next;
};

const COMPLEMENT_SCENES: Record<WireframeArchetype, WireframeArchetype[]> = {
  "modal-footer": ["modal-footer", "form-panel", "toolbar-header", "list-card"],
  "form-panel": ["form-panel", "modal-footer", "toolbar-header", "list-card"],
  "toolbar-header": ["toolbar-header", "list-card", "form-panel", "app-frame"],
  "list-card": ["list-card", "toolbar-header", "form-panel", "app-frame"],
  "app-frame": ["app-frame", "list-card", "toolbar-header", "form-panel"],
  "chat-workspace": ["chat-workspace", "list-card", "app-frame", "form-panel"],
};

export function buildCutscenes(slug: string, spec: SandboxSpec): CutsceneDef[] {
  const base = defaultValues(spec);
  if ("open" in base) base.open = false;

  const curated = CURATED_CUTSCENES[slug];
  if (curated) {
    return curated.map((entry) => ({
      id: entry.id,
      label: entry.label,
      archetype: entry.archetype,
      thumb: entry.thumb,
      values: safeOverlay(base, entry.overrides),
    }));
  }

  const primary = ARCHETYPE_BY_SLUG[slug] ?? "form-panel";
  const archetypes = COMPLEMENT_SCENES[primary];

  const scenes: CutsceneDef[] = spec.scenes.slice(0, 4).map((scene, idx) => {
    const merged = safeOverlay(base, scene.values);
    if ("open" in merged) merged.open = false;
    const arch = archetypes[idx % archetypes.length];
    return {
      id: scene.id || `scene-${idx + 1}`,
      label: scene.label.slice(0, 8),
      archetype: arch,
      thumb: thumbForArchetype(arch),
      values: merged,
    };
  });

  if (scenes.length === 0) {
    scenes.push({
      id: "base",
      label: "기본",
      archetype: primary,
      thumb: thumbForArchetype(primary),
      values: base,
    });
  }

  // 변형·상태 컷신이 1~2개뿐인 컴포넌트는 첫 축 값을 활용해 3~4컷신으로 채워 주면 전환감이 산다.
  const variantCtrl = spec.controls.find(
    (c) => c.kind === "enum" && (c.name === "variant" || c.name === "color" || c.name === "size"),
  );
  if (scenes.length < 3 && variantCtrl && variantCtrl.kind === "enum") {
    for (const opt of variantCtrl.options) {
      if (scenes.length >= 4) break;
      if (!opt.value || opt.value === variantCtrl.default) continue;
      const arch = archetypes[scenes.length % archetypes.length];
      scenes.push({
        id: `${variantCtrl.name}-${opt.value}`,
        label: opt.label.slice(0, 8),
        archetype: arch,
        thumb: thumbForArchetype(arch),
        values: { ...base, [variantCtrl.name]: opt.value },
      });
    }
  }

  return scenes.slice(0, 4);
}
