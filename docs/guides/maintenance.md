# 자동 운영

소개 문서가 말하는 "오래 유지할 수 있는 운영 환경"의 실제 구성입니다. 웹 표준 변화와 의존성·보안 이슈를 정해진 주기로 살피고, 자동으로 처리할 일과 사람이 판단할 일을 나눕니다. 운영 방식을 바꾸거나 워크플로를 손볼 때 따릅니다.

## 구성

모두 GitHub Actions(`ubuntu-latest` 기본 실행기)로 돕니다. 워크플로는 `.github/workflows/`에 있고, 결과는 GitHub 이슈와 Draft PR, GitHub Pages 배포로 남습니다.

| 워크플로                 | 주기(서울)     | 하는 일                                                                       | 결과                                |
| ------------------------ | -------------- | ----------------------------------------------------------------------------- | ----------------------------------- |
| `check.yml`              | main 푸시·PR   | `pnpm check` 전체(브라우저 테스트 포함)                                       | 실행 결과                           |
| `deploy-pages.yml`       | main 푸시      | 전체 빌드(`apps/site` 정적 산출물) 후 GitHub Pages 배포                       | `https://ui.haekii.org` 반영        |
| `publish.yml`            | `v*` 태그·수동 | `pnpm check` 통과 후 `@haekii-studio/ui` 외 2종 OIDC + Provenance npm 배포    | npmjs.com 반영                      |
| `weekly-audit.yml`       | 매주 월 09:30  | 보안 취약점·의존성 새 버전·프레임워크 지원 범위·정적 검사·민감 정보 노출 점검 | `inbox:audit` 이슈 하나를 갱신·닫음 |
| `weekly-maintenance.yml` | 매주 일 11:00  | patch·보안 갱신, `agent:weekly` 이슈 처리(Gemini CLI)                         | Draft PR                            |
| `monthly-standards.yml`  | 매월 1일 10:30 | 새 웹 표준 기능·폐기·의존성 major 조사(Gemini CLI)                            | `inbox:upgrade` 이슈 최대 3건       |

- 주간 점검은 AI 없이 `scripts/audit.mjs`가 합니다. React·Angular 어댑터도 워크스페이스에 있어 취약점·새 버전 점검에 함께 들어가고, 어댑터가 받는 범위(React·Angular는 `peerDependencies`, Zag.js는 `dependencies`)가 최신 major를 받는지도 따로 봅니다.
- AI가 하는 일은 [docs/agents/maintenance/](../agents/maintenance/README.md)의 문서가 정합니다. 할 일을 바꾸려면 워크플로가 아니라 그 문서를 고칩니다.
- 주간 정비에서 AI는 저장소 쓰기 권한 없이 파일만 고치고, 보호 경로 확인과 검사를 통과한 뒤에 워크플로 단계가 푸시·PR을 만듭니다.
- 모든 워크플로는 GitHub 저장소의 Actions 탭에서 손으로 다시 돌릴 수 있습니다(`workflow_dispatch`).

## 비밀 값

이슈·PR·Pages 배포는 GitHub Actions가 기본 제공하는 `GITHUB_TOKEN`으로 처리합니다. Gemini CLI를 쓰는 워크플로 2종만 저장소 설정 → Secrets and variables → Actions에 아래 키를 둡니다. 키가 아직 없으면 두 워크플로는 오류 없이 건너뜁니다.

| 이름             | 내용                                                               |
| ---------------- | ------------------------------------------------------------------ |
| `GEMINI_API_KEY` | `weekly-maintenance.yml` · `monthly-standards.yml`의 Gemini CLI 키 |

## 사람이 하는 일

- `inbox:audit`·`inbox:upgrade` 이슈는 `needs-triage`로 열립니다. 읽고 [트리아지 라벨](../agents/triage-labels.md)로 판정합니다.
- 에이전트에게 맡길 이슈에는 `ready-for-agent`와 함께 `agent:weekly`를 붙입니다. 다음 주간 정비가 처리합니다. `ready-for-agent`만 붙은 이슈는 건드리지 않습니다.
- 주간 정비 Draft PR은 Check 결과를 보고, "시각 확인 필요"가 적혀 있으면 확인 사이트에서 본 뒤 병합합니다.
- GitHub 저장소 설정 → Actions → General → Workflow permissions에서 **"Allow GitHub Actions to create and approve pull requests"**를 켜 두어야 주간 정비가 Draft PR을 만들 수 있습니다.

## 민감 정보

저장소·이슈·PR·커밋은 모두 공개입니다. 토큰과 API 키는 GitHub Actions Secrets와 로컬 환경 변수에만 두고 저장소에 적지 않습니다. 주간 점검이 커밋된 파일에서 IP 주소·토큰 모양의 값·개인 키를 찾아 알립니다.
