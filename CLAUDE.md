# FI-FE-CORE

[찾길](https://www.finditem.kr/) 프론트엔드의 공유 패키지 `@finditem/core`를 만드는 리포. 모바일 앱(`FI-FE`)과 PC 앱(`FI-FE-PC`)이 똑같이 동작해야 하는 코드(로그인과 인증, API 호출, 로그인 상태 저장소, 범용 함수와 훅)를 담는다. 화면, 문구, 라우트, 토스트는 각 앱에 남는다.

패키지는 npmjs.com에 **공개**로 배포한다. 이 리포도 공개다. 그래서 한 번 배포한 코드는 회수할 수 없다고 보고 작업한다.

## 먼저 읽을 문서

작업을 시작하기 전에 아래 문서에서 해당하는 부분을 읽는다. 이 파일에는 핵심 규칙만 있다.

| 문서                                         | 내용                                                                                                          | 언제                           |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| [`docs/guide.md`](docs/guide.md)             | 용어, core와 앱 중 어디서 고칠지, 상황별 절차(추가, 수정, 출시, 급한 수정), 앱에서 core 버전 올리기, FAQ      | 모든 작업 전                   |
| [`docs/code-guide.md`](docs/code-guide.md)   | 서랍 고르기, 폴더 구조, core에서 하지 않는 것, API 훅 규칙, 설정 값, 테스트, 사용법 변경 절차, 변경 기록 종류 | 코드를 추가하거나 고칠 때      |
| [`docs/development.md`](docs/development.md) | 개발 환경, 로컬 연결(yalc), 배포 흐름                                                                         | 앱과 함께 확인하거나 배포할 때 |
| [`docs/tsdoc-guide.md`](docs/tsdoc-guide.md) | 주석 태그와 유형별 템플릿                                                                                     | export하는 함수와 훅을 쓸 때   |

스킬도 있다. PR을 만들 때는 `create-pr`, FI-FE의 코드를 core로 옮길 때는 `move-from-fe`를 실행한다.

## 스택

- TypeScript 5, React 19(peer), React Compiler(빌드 시 Babel 프리셋으로 적용)
- 빌드: Vite 8 라이브러리 모드, `vite-plugin-dts`로 타입 파일 생성, `preserveModules`
- 테스트: Jest(ts-jest, jsdom)
- 배포: Changesets. develop은 canary, main은 정식(latest). npm trusted publishing(OIDC)으로 토큰 없이 배포
- 로컬 연결: `yalc`(`npm link`는 React를 두 벌 로드하므로 쓰지 않는다)

## 구조

```
src/
  utils/   순수 함수. 함수 하나당 폴더 하나
  react/   범용 훅. 훅 하나당 폴더 하나
  store/   로그인 상태 저장소(zustand). 스토어 하나당 폴더 하나
  api/     _base(axios, 인증, 베이스 쿼리 훅), config(configureCore), 도메인별 api/ types/
  next/    서버 전용. 토큰 확인, Route Handler 로직, 서버 프리패치
  sentry/  Sentry 전송 전에 토큰과 개인정보를 가리는 함수와 설정 값
  mocks/   API 타입을 쓰는 테스트용 fixture
```

- 각 폴더가 하나의 서랍(패키지 입구)이고, 앱은 `@finditem/core/<서랍>`으로만 import한다. 루트와 서랍보다 깊은 경로는 `exports`에 없다.
- 서랍을 더하거나 바꾸면 `package.json`의 `exports`, `vite.config.ts`의 `drawers`, `eslint.config.mjs`의 경계 규칙을 함께 고친다.

## 서랍 경계 (ESLint로 강제)

- import 방향: `utils` ← `react`, `store` ← `api` ← `next`. `mocks`는 `api`의 타입만 쓴다. `sentry`는 다른 서랍을 import하지 않고, 다른 서랍도 `sentry`를 import하지 않는다.
- `sentry` 서랍은 브라우저, 서버, Edge가 함께 쓴다. `@sentry/nextjs`는 타입만 import한다.
- `next` 서랍은 서버 전용이다. middleware(Edge)나 브라우저가 쓰는 코드는 `next`에 두지 않고 `utils`에 둔다. 서랍 입구가 다시 export하는 모듈을 번들러가 따라 들어가기 때문이다.
- core 안에서는 상대 경로만 쓴다. `@/*` 별칭, `next-intl`, `next/navigation`, `@/i18n/*`를 import하지 않는다. 문구와 화면 이동은 앱 콜백으로 넘긴다.
- 환경 변수를 읽지 않는다. `import.meta.env`는 금지이고, 서버 주소 같은 값은 앱이 `configureCore`로 넘긴다. 서버 비밀 값(API 키 등)은 앱의 Route Handler가 인자로 넘긴다.

## 공개 패키지라서 지키는 것

- 서버 비밀 값, 내부 전용 로직, 실제 개인정보가 들어간 mock 데이터를 넣지 않는다.
- 배포 파일은 `dist`만이다(`package.json`의 `files`). CI가 `dist`에 `import.meta.env`, `NEXT_PUBLIC_` 흔적이 없는지 검사한다.
- 공개 API를 지우거나 시그니처를 바꿀 때는 먼저 `@deprecated` TSDoc을 붙여 배포하고, 두 앱이 옮긴 뒤 다음 메이저에서 지운다.

## 의존성

- `react`, `react-dom`, `@tanstack/react-query`, `zustand`는 필수 peer다. 앱이 설치하고, core는 자기 복사본을 갖지 않는다. 그래야 QueryClient와 스토어가 앱마다 하나로 유지된다.
- `next`, `@sentry/nextjs`는 선택 peer다.
- `axios`, `@stomp/stompjs`, `clsx`, `es-toolkit`, `react-intersection-observer`, `server-only`는 `dependencies`다.
- 빌드 도구(vite, 플러그인, babel, typescript)는 `^` 없이 정확한 버전으로 고정한다. 빌드 결과에 직접 영향을 주기 때문이다.

## 커밋 컨벤션 (commitlint 강제)

- type: `feat`, `fix`, `docs`, `hotfix`, `refactor`, `test`, `chore`, `rename`, `asset`, `design`, `a11y` 중 하나
- scope 필수 (비워두면 커밋 실패). 서랍이나 도메인 이름을 쓴다. 예: `feat(utils): parseNumber 추가`, `feat(api): inquiry 도메인 이전`

## 브랜치 전략

- 상시 브랜치는 `develop`(개발 통합, canary 배포)과 `main`(정식 배포) 두 개다. FI-FE와 달리 `release` 브랜치가 없다.
- 임시 브랜치는 `develop`에서 분기해 `develop`으로 머지한다. 접두어는 커밋 type에 맞춘다(`feature/*`, `fix/*`, `chore/*` 등).
- `hotfix/*`만 `main`에서 분기해 `main`으로 머지하고, 그 뒤 `main`을 `develop`으로 back-merge하는 PR을 올린다.
- develop, main은 ruleset으로 보호된다. 직접 push, 삭제, force push가 막혀 있고 PR로만 머지한다.

## Changeset

- 코드를 바꾸는 PR에는 `npx changeset`으로 만든 변경 기록을 넣는다. 버전 올림 종류(patch, minor, major)를 고른다.
- 배포할 변경이 없는 PR(문서, CI, 설정)에는 `npx changeset --empty`로 빈 기록을 넣는다. CI가 changeset 없는 PR을 막는다.
- 정식 배포 순서는 "Version Packages" PR 머지 → develop → main 승격 PR 머지 → `release` environment 승인이다. 순서를 바꾸면 main 버전이 이미 배포된 버전과 같아 아무것도 배포되지 않는다.
- Version Packages PR과 승격 PR은 FI-FE-CORE에만 설치된 GitHub App `finditem-core-bot`의 토큰(`CORE_BOT_APP_ID`, `CORE_BOT_PRIVATE_KEY`)으로 만든다. `GITHUB_TOKEN`으로 만들면 CI가 돌지 않기 때문이다. 이 앱은 다른 리포에 설치하지 않고, `finditem-bot`을 CORE에 설치하지 않는다(FI-FE 쓰기 권한자가 CORE에 쓸 수 있게 되므로).

## 검증 커맨드

- 기본: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run check:pack`
- CI(`ci.yml`)는 위에 더해 `npm audit signatures`, `npm pack --dry-run`, `dist` 환경 변수 흔적 검사, changeset 확인을 한다.

## 테스트와 PR

- 테스트 파일은 대상 코드 옆에 둔다(`*.test.ts`). FI-FE에서 코드를 옮겨 올 때 그 코드의 테스트도 함께 옮긴다.
- FI-FE에서 옮겨 오면서 import 경로만 바뀐 테스트는 옮기는 PR에 함께 넣고, PR 본문에 "경로만 바뀐 테스트 포함"이라고 적는다. 이때 테스트의 `expect` 줄은 바뀌면 안 된다.
- 기대값이 바뀌는 테스트 수정, 새로 추가하는 테스트는 `test/*` 브랜치의 별도 PR로 올린다.
- core와 앱을 함께 고칠 때는 core PR과 앱 PR을 따로 만들고 본문에 서로의 링크를 적는다(FI-FE는 `create-pr` 스킬이 core PR 링크를 넣는다). core PR이 먼저 머지되어야 한다.

## 텍스트 작성 원칙

커밋 메시지, PR 본문, 코드 주석 등 Claude가 작성하는 모든 텍스트 산출물은 온전한 문장으로만 작성하고 이모티콘을 사용하지 않는다.

## React Compiler와 메모이제이션

빌드할 때 React Compiler가 적용된다(`vite.config.ts`의 `reactCompilerPreset`). 훅 내부에서 `useMemo`, `useCallback`을 수동으로 작성하지 않는다. 외부 라이브러리 API가 메모이즈된 값을 명시적으로 요구하는 경우처럼 컴파일러가 커버하지 못하는 예외에서만 쓰고, 그 이유를 주석으로 남긴다.

## 코드 컨벤션

- 주석(TSDoc): [`docs/tsdoc-guide.md`](docs/tsdoc-guide.md)를 따른다(FI-FE와 같은 가이드). export하는 함수와 훅에는 반드시 쓴다. 핵심 규칙은 다음과 같다.
  - 타입으로 알 수 있는 정보는 주석에 중복해 적지 않는다.
  - "무엇을 하는지"를 넘어 "어떻게 쓰는지"와 "주의할 점"에 집중한다.
  - `[요약/상세]` → `[인터페이스/파라미터]` → `[예시]` 3단 구조로 쓴다. 매개변수가 없으면 2단으로 줄인다.
  - JSDoc 스타일(`@param {string} name`)을 쓰지 않는다. `@remarks`, `@returns`로 쓴다.
  - 매개변수가 1~2개면 직접 정의하고 `@param`으로 설명한다. 많거나 객체 구조면 `interface`로 분리한다.
- 여러 곳에서 참조하는 대문자 상수는 별도 상수 파일로 분리한다.
- TODO 주석은 `TODO(담당자): 할 일` 형태로 담당자를 적는다.

## 표준 작업 흐름

1. 기존 코드 패턴과 서랍 구조를 따른다. 새 서랍이나 새 디렉토리 규칙을 임의로 만들지 않는다.
2. 로컬 `git commit`은 자율적으로 할 수 있다. 이번 응답에서 직접 건드린 파일만 `git add`한다(`git add -A`, `git add .` 금지). 커밋 직전 `git status`로 staging 대상을 확인한다.
3. `git push`, PR 생성, 배포 승인 등 원격에 영향을 주는 작업은 사용자가 명시적으로 요청하기 전에는 하지 않는다. force-push는 하지 않는다.
4. 커밋, push, PR은 작업자 본인의 GitHub 계정으로 한다. `gh auth status`로 활성 계정이 맞는지 먼저 확인하고, 여러 계정이 있으면 `GH_TOKEN=$(gh auth token -u <계정>) gh ...`처럼 계정을 지정해 실행한다.
5. core PR의 머지와 정식 배포 승인은 김준열이 한다. 에이전트는 머지하거나 승인하지 않는다.
