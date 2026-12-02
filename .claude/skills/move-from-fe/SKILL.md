---
name: move-from-fe
description: FI-FE에 있는 유틸, 훅, 스토어, API 훅 같은 코드를 FI-FE-CORE로 옮기는 작업을 요청받았을 때 이 스킬을 실행한다. 옮길 대상의 분류, FI-FE 원본을 그대로 복사하는 방법, 테스트와 변경 기록, 앱 쪽 후속 작업을 안내한다. core에 새 코드를 처음부터 작성하는 작업에는 사용하지 않는다.
---

# move-from-fe

FI-FE의 코드를 core로 옮길 때의 절차다. 전체 계획(어떤 코드를 어느 서랍으로, 어떤 순서로)은 FI-FE 리포 소유자(김준열)가 관리하는 마이그레이션 리포트에 있다. 대상이 불분명하면 옮기기 전에 사용자에게 확인한다.

## 1. 옮겨도 되는 코드인지 확인

- 두 앱에서 똑같이 동작해야 하는 코드인가.
- 화면, 문구(`next-intl`), 앱 라우트(`@/app`, `@/i18n`), 토스트와 컨텍스트, 앱 설정(분석 ID, 관리자 주소), SEO에 기대지 않는가.
- 기대는 부분이 있으면 그대로 옮기지 않는다. 먼저 FI-FE 안에서 그 부분을 앱 콜백이나 인자로 떼어 내는 작업이 필요하다(`docs/code-guide.md` 4절). 이 작업은 FI-FE PR로 따로 한다.
- 옮길 코드가 import하는 타입과 상수도 함께 옮긴다. 앱 코드만 쓰는 타입과 상수는 옮기지 않는다.

## 2. 서랍 고르기

`docs/code-guide.md` 1절의 표를 따른다. middleware(Edge)나 브라우저가 쓰는 함수는 `next`가 아니라 `utils`에 둔다.

## 3. FI-FE 원본을 그대로 복사

로컬 작업 트리가 아니라 FI-FE의 `origin/develop`을 기준으로 한다. 내용은 바꾸지 않는다. 로직 변경은 옮기는 PR에 섞지 않는다.

```bash
git -C ../FI-FE fetch origin
mkdir -p src/<서랍>/<이름>
git -C ../FI-FE show origin/develop:src/<원본 경로>/<이름>.ts      > src/<서랍>/<이름>/<이름>.ts
git -C ../FI-FE show origin/develop:src/<원본 경로>/<이름>.test.ts > src/<서랍>/<이름>/<이름>.test.ts
```

- 원본의 `@/...` import는 core 안의 상대 경로로 바꾼다. 이것만 예외적으로 바뀐다.
- 서랍 입구(`src/<서랍>/index.ts`)에서 export한다.
- 복사 뒤 원본과 비교해 import 경로 외에는 같은지 확인하고, 그 결과를 PR 본문에 적는다.

```bash
diff <(git -C ../FI-FE show origin/develop:src/<원본 경로>/<이름>.ts) src/<서랍>/<이름>/<이름>.ts
```

## 4. 테스트

- 원본 테스트를 함께 옮긴다. 테스트의 `expect` 줄은 바꾸지 않는다.
- 테스트가 앱의 mock 데이터(`@/mock/data`)를 쓰면, 같은 값을 core의 `mocks` 서랍이나 테스트 파일 안에 둔다.
- 테스트가 앱 코드(`@/components` 등)를 import하면 그 테스트는 옮기지 않고 앱에 남긴다.

## 5. 변경 기록과 검사

- `npx changeset`으로 `minor` 변경 기록을 남긴다. 내용은 "<서랍>에 <이름>을 추가합니다. FI-FE의 같은 코드를 옮긴 것입니다." 형식으로 쓴다.
- `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run check:pack`을 통과시킨다.
- PR은 `create-pr` 스킬로 올린다.

## 6. 앱 쪽 후속 작업 (FI-FE 리포)

core PR이 머지되어 테스트용 버전(canary)이 나온 뒤에 한다. core PR보다 먼저 머지하지 않는다.

1. FI-FE의 중간 브랜치(`refactor/core-migration`)에서 작업 브랜치를 만든다. 전환 기간에는 FI-FE 전환 PR의 base가 develop이 아니라 이 중간 브랜치다.
2. 테스트용 버전을 정확한 버전으로 설치한다(`npm i -E @finditem/core@<버전>`).
3. 앱의 import를 `@finditem/core/<서랍>`으로 바꾸고 원본을 지운다.
4. 그 코드를 `jest.mock`으로 가짜로 바꾸던 테스트의 경로도 `@finditem/core/<서랍>`으로 바꾼다. 경로만 바뀐 테스트는 같은 PR에 넣고 PR 본문에 적는다.
5. 앱 PR 본문에 core PR 링크를 넣는다. 앱 CI가 core PR이 머지됐는지 확인한다.
