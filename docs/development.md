# 개발 문서

`@finditem/core`를 개발하고 앱에 연결하는 방법입니다. 이 문서는 리포에만 있고 npm 패키지에는 들어가지 않습니다.

모바일 앱(`FI-FE`)과 PC 앱(`FI-FE-PC`)이 똑같이 동작해야 하는 로그인과 인증, API 호출, 로그인 상태 저장소, 범용 함수와 훅을 담습니다. 화면, 문구, 라우트, 토스트는 각 앱에 있습니다. 작업 규칙은 루트의 `CLAUDE.md`를 따릅니다.

상황별 작업 절차와 FAQ는 [`guide.md`](guide.md), 코드 작성 규칙은 [`code-guide.md`](code-guide.md)에 있습니다.

## 서랍

앱은 아래 경로로만 import합니다. 루트(`@finditem/core`)와 서랍보다 깊은 경로는 막혀 있습니다.

| 경로                    | 내용                                                     | 쓰는 곳              |
| ----------------------- | -------------------------------------------------------- | -------------------- |
| `@finditem/core/utils`  | 순수 함수(날짜 포맷, 거리 계산, 인증 쿠키 삭제 등)       | 브라우저, 서버, Edge |
| `@finditem/core/react`  | 범용 훅(무한 스크롤, 바깥 클릭 등)                       | 브라우저             |
| `@finditem/core/store`  | 로그인 상태 저장소                                       | 브라우저             |
| `@finditem/core/api`    | API 공통 틀, 인증 처리, 도메인별 API 훅, `configureCore` | 브라우저, 서버       |
| `@finditem/core/next`   | 토큰 확인, Route Handler 로직, 서버 프리패치             | 서버 전용            |
| `@finditem/core/sentry` | Sentry 전송 전에 토큰과 개인정보를 가리는 함수와 설정    | 브라우저, 서버, Edge |
| `@finditem/core/mocks`  | 테스트용 fixture                                         | 테스트, Storybook    |

## 앱에 설치하기

```bash
npm i -E @finditem/core
```

공개 패키지라서 토큰이나 로그인이 필요 없습니다. 아래 라이브러리는 core가 설치하지 않으므로 앱이 직접 설치합니다(peer).

| 라이브러리                         | 필요한 경우                    |
| ---------------------------------- | ------------------------------ |
| `react`, `react-dom`               | 항상                           |
| `@tanstack/react-query`, `zustand` | 항상                           |
| `next`                             | `next` 서랍을 쓸 때            |
| `@sentry/nextjs`                   | `sentry` 서랍을 쓸 때(11 이상) |

앱 설정에 필요한 것은 다음과 같습니다.

- `.npmrc`에 `save-exact=true`를 넣어 정확한 버전으로 설치합니다.
- Tailwind `content`에 `./node_modules/@finditem/core/dist/**/*.js`를 넣습니다. 일부 유틸이 클래스 이름을 만들기 때문입니다.
- Jest `transformIgnorePatterns`와 transform 대상에 `@finditem`을 넣습니다. 이 패키지는 ESM입니다.
- 앱 진입점에서 `configureCore`로 서버 주소, 보호 라우트 판정 함수, 세션 만료 로그인 주소를 넘깁니다. `configureCore`는 인증 코드를 옮기는 단계에서 추가됩니다.

## 개발

```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run check:pack
```

### 앱과 함께 고칠 때

FI-FE-CORE와 앱 리포를 같은 상위 폴더에 나란히 클론하고 `yalc`로 연결합니다. `npm link`는 React를 두 벌 로드하므로 쓰지 않습니다.

```bash
# FI-FE-CORE에서: 빌드할 때마다 앱에 자동 반영
npm run dev:yalc

# 앱 리포에서: 처음 한 번
npx yalc add @finditem/core

# 앱 PR을 올리기 전에 반드시 되돌림
npx yalc remove @finditem/core
```

yalc로 연결한 상태에서는 `node_modules/@finditem/core`가 `.yalc` 폴더를 가리키는 링크라서, 앱의 Jest가 core 파일을 변환하지 못해 테스트가 실패할 수 있습니다. 이때는 링크를 복사본으로 바꾸면 npm으로 설치한 경우와 같아져 테스트가 돕니다.

```bash
# 앱 리포에서: Jest를 돌리기 전에
rm -rf node_modules/@finditem/core && cp -R .yalc/@finditem/core node_modules/@finditem/core
```

`npm install`이나 `yalc update`를 다시 하면 링크로 돌아가므로, 그 뒤에는 복사를 다시 합니다.

앱 `package.json`에 `"file:.yalc`가 남은 채로 올리면 앱 CI가 막습니다. PR은 core와 앱에 따로 올리고 본문에 서로의 링크를 적은 뒤, core PR을 먼저 머지합니다([`guide.md`](guide.md) 3-3절).

## 배포 흐름

1. 코드를 바꾸는 PR에 `npx changeset`으로 변경 기록을 넣습니다.
2. develop에 머지되면 canary 버전(예: `0.1.0-canary-20261201093000-<커밋>`)이 `canary` 태그로 배포됩니다. 앱 develop은 이 버전을 정확한 버전으로 설치해 확인합니다.
3. "Version Packages" PR을 머지하면 쌓인 변경 기록으로 버전이 올라갑니다. 평소에는 열어 두고, 정식 배포할 때만 머지합니다.
4. 그다음 develop → main 승격 PR을 머지하고 `release` environment에서 승인하면 정식 버전(`latest`)이 배포됩니다. 반드시 Version Packages PR을 먼저 머지합니다. 순서를 바꾸면 버전이 그대로라 아무것도 배포되지 않습니다.

두 PR은 `finditem-core-bot` 앱이 만들고 갱신하므로, 열리거나 바뀔 때 `ci`가 자동으로 돕니다. 5. 앱은 release로 올리기 전에 canary를 정식 버전으로 바꿉니다.

배포는 GitHub Actions만 하고, npm trusted publishing으로 저장해 둔 토큰 없이 배포합니다. 개인 PC에서 `npm publish`를 하지 않습니다.
