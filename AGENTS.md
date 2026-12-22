# Haekii UI

프레임워크에 묶이지 않는 디자인 시스템(일반 CSS 토큰·컴포넌트 스타일 위에 React·Angular 두 구현을 기본 제공, ADR 0024 · 0068)과 적응형 UI/UX 패턴을 관리합니다. [Haekii Studio](https://github.com/haekii-studio) 공개 저장소(`haekii-studio/ui`)이며, 지침과 문서는 한국어로 씁니다. Claude Code는 `CLAUDE.md`(`@AGENTS.md` 한 줄)를 거쳐 이 파일을 읽습니다.

| 경로                   | 역할                                                                                                        |
| ---------------------- | ----------------------------------------------------------------------------------------------------------- |
| `packages/ui`          | 공통 기반(`@haekii-studio/ui`, 일반 CSS·토큰·테마·Zag.js 코어·그림 자산·계약 메타데이터)                    |
| `packages/react`       | React 어댑터(`@haekii-studio/ui-react`, `@haekii-studio/ui` CSS·코어·Zag.js). 표준 마크업을 직접 만듦       |
| `packages/angular`     | Angular 어댑터(`@haekii-studio/ui-angular`, `@haekii-studio/ui` CSS·코어·Zag.js). 원래 요소에 붙는 디렉티브 |
| `apps/site`            | 만든 것만 보여 주는 Astro SSG 확인 사이트 (`pnpm dev`, 포트 5176, GitHub Pages `ui.haekii.org`)             |
| `apps/preview-angular` | 사이트 컴포넌트 문서가 iframe으로 띄우는 Angular 견본 앱. 빌드 결과는 사이트 public                         |

<!-- managed:context:start -->

## 조직 표준 가이드 (`.agents/context.lock.json` 관리 · 작업 전 필수 읽기)

| 규칙                                            | 경로                             | 버전     | 요약                                                               |
| ----------------------------------------------- | -------------------------------- | -------- | ------------------------------------------------------------------ |
| GitHub Flow · 결정 단위 커밋 · RC 릴리스 가이드 | `docs/guides/git-and-release.md` | `v0.2.1` | 브랜치 전략, PR 머지, CI 검사, vX.Y.Z-rc.N → 정식 릴리스 태그 규약 |

<!-- managed:context:end -->

## 작업 원칙

- **이름**: `docs/guides/components.md`를 기준으로 삼습니다. 새 컴포넌트를 만들 때 먼저 그 표에 한 줄을 추가하고, 정한 slug를 CSS 클래스(`.hkui-<slug>`)·CSS 파일·변형 타입·어댑터 파일·검증 앱 항목 slug에 똑같이 씁니다.
- **분류**: 컴포넌트는 `apps/site/src/shared/config/categories.ts`의 분류(Apple HIG 분류와 HIG 한국어판 표기, ADR 0025)를 따르고, 확인 사이트의 사이드바·개요가 그 분류로 묶어 보입니다. 새 컴포넌트를 만들 때 분류와 쓰임(쓸 때·쓰지 않을 때·대신 쓸 것·접근성)을 먼저 정합니다.
- **시각 확인**: 컴포넌트 문서 UI에 별도 확인 상태 배지는 두지 않습니다. 사용자가 확인 사이트에서 직접 보고 문제를 알려 주면 그때 수정합니다.
- **두 구현 함께**: 컴포넌트 하나를 만들 때 CSS·React·Angular 어댑터·테스트·샌드박스 문서(`entities/catalog/entries/<slug>/`의 guide·sandbox·code와 두 무대의 렌더러)를 한 번에 끝냅니다. 일부 구현만 먼저 내지 않습니다.
- **CSS 우선**: 생김새 변경은 `packages/ui/src/styles/`와 토큰에서 하고, 어댑터는 `.hkui-*` 클래스와 data/ARIA 속성만 붙입니다.
- **다이어그램**: 해키스튜디오 문서의 모든 다이어그램은 한손 스케치(드로잉) 스타일로 통일합니다. `apps/site`에서는 `shared/ui/doc-diagram.astro`와 `shared/lib/sketch-svg.ts`를 쓰고, 외부 프레임워크를 구분할 때는 원래 프레임워크 색(예: React 파랑, Angular 빨강)을 반영합니다.
- **예시 내용**: 시연과 예시 화면은 프로젝트·문서·일정 같은 범용 도메인으로 새로 만듭니다. 특정 회사 제품의 이름·화면·코드·URL은 넣지 않습니다.
- **참고 자료**: 외부 프로젝트는 기법만 참고하고 코드나 값을 복사하지 않습니다.
- **민감 정보**: 저장소·이슈·PR·커밋은 공개입니다. 토큰·API 키는 GitHub Actions Secrets와 로컬 환경 변수에만 두고 저장소 파일·문서·커밋에 남기지 않습니다.
- **커밋**: 검증(`pnpm check`)을 통과한 결정·배치 단위(특히 대규모 리팩터링 직전 체크포인트)마다 로컬에 자동 커밋합니다. 사용자의 기존 staging이나 무관한 변경은 섞지 않습니다.
- **푸시 · 배포**: 원격 푸시(`git push`)와 npm 배포는 사용자 요청 시에만 합니다. 확인 사이트(`https://ui.haekii.org`)는 `main` 푸시 시 GitHub Actions(`deploy-pages.yml`)가 GitHub Pages로 자동 배포합니다.
- **검사**: 변경 후 `pnpm check`를 통과시킵니다.

## 프로젝트 가이드 (작업 전 필수 읽기)

| 대상 경로 · 작업             | 먼저 읽을 문서                 |
| ---------------------------- | ------------------------------ |
| 이름·분류·재질 등 방향 결정  | `docs/adr/` (관련 결정기록)    |
| 컴포넌트 이름 정하기         | `docs/guides/components.md`    |
| `packages/ui/src/styles`     | `docs/guides/css.md`           |
| `apps/site/` 구조            | `docs/guides/astro-fsd.md`     |
| 사이트 배포 · GitHub Pages   | `docs/guides/deploy.md`        |
| 자동 운영 · GitHub Actions   | `docs/guides/maintenance.md`   |
| 화면 문구 · 문서 · 주석 쓰기 | `docs/guides/writing.md`       |
| 이슈 생성 · 조회 · 상태 변경 | `docs/agents/issue-tracker.md` |
| 이슈 트리아지                | `docs/agents/triage-labels.md` |

## 워크플로

- **작업 절차**: 이 저장소의 모든 요청은 답하거나 도구를 쓰기 전에 먼저 `vibe` 스킬을 불러 그 절차를 따릅니다(이미 이 대화에서 불렀으면 생략). 프로젝트 규칙이 다르면 프로젝트 규칙을 우선합니다.
- **결정기록(ADR)**: `docs/adr/NNNN-<slug>.md`. 되돌리기 어렵고 대안을 기각한 결정을 남깁니다. 작업 전 관련 ADR을 확인해 기각한 안을 다시 제안하지 않습니다. 커밋된 ADR은 고치지 않고 새 ADR로 대체합니다.
- **기능 명세**: `docs/specs/`는 쓰지 않습니다. 컴포넌트와 패턴의 쓰임은 `entries/<slug>/guide.ts`에, 방향을 정한 이유는 ADR에 둡니다.
- **기준 스킬**: UI/UX 판단 기준은 이 저장소의 컴포넌트 문서(`entries/<slug>/guide.ts`)와 ADR입니다. `apps/site` 구조는 `frontend-engineering` 스킬(FSD)과 `docs/guides/astro-fsd.md`를 따릅니다.
- **이슈 트래커**: GitHub(`haekii-studio/ui`). 명령과 규칙은 `docs/agents/issue-tracker.md`를 따릅니다.
