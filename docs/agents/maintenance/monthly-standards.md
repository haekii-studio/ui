# 월간 웹 표준 점검 (Monthly Standards)

웹 표준의 새 기능, 쓰고 있는 기능의 폐기, 핵심 의존성의 큰 변화를 살펴 사람이 판단할 제안을 `inbox:upgrade` 이슈로 남깁니다. 코드는 고치지 않습니다. 먼저 [공통 규칙](README.md)을 읽습니다.

## 절차

1. `AGENTS.md`, `docs/adr/` 전체, `docs/guides/css.md`를 읽어 지금 쓰는 기능과 이미 기각한 대안을 파악합니다.
2. `gh issue list --state all --label inbox:upgrade --json number,title,state`로 이미 다룬 주제를 확인해 중복을 피합니다.
3. 1차 출처만 근거로 삼습니다.
   - 브라우저 지원: web.dev Baseline, MDN, 각 브라우저 공식 릴리스 노트
   - 의존성: Zag.js, Astro, lightningcss의 공식 문서·릴리스 노트
   - 프레임워크 어댑터: React(react.dev 블로그·릴리스 노트), Angular(angular.dev 릴리스 노트·지원 일정)
4. 아래 질문에 해당하는 것만 고릅니다.
   - 지금 직접 구현하거나 라이브러리(Zag.js 등)에 맡긴 동작을 브라우저 기본 기능으로 바꿀 수 있게 되었는가
   - 지금 쓰는 CSS·HTML·JS 기능이 폐기되었거나 동작이 바뀌었는가
   - 핵심 의존성의 새 major가 우리 구조에 영향을 주는가
   - React·Angular의 새 major나 지원 종료 일정이 어댑터(`packages/react`, `packages/angular`)가 받는 범위나 견본 앱(`apps/preview-angular`)에 영향을 주는가
5. 실제로 바꿀 가치가 분명한 것만 **최대 3건** 만듭니다. 없으면 만들지 않고 끝냅니다.

   ```sh
   gh issue create --label inbox:upgrade,needs-triage --title "[웹 표준] …" --body-file <본문>
   ```

## 이슈 본문

- **무엇이 바뀌었나**: 출처 링크와 지원 범위(Baseline 단계 등)
- **우리에게 닿는 곳**: 저장소 안 파일 경로
- **제안**: 바꾸는 방법과 감수할 것. ADR에서 기각한 안이면 다시 제안하지 않습니다. 기각 사유가 사라졌다면 그 근거를 적습니다.
- **판단할 사람에게**: 결정이 필요한 질문 하나
