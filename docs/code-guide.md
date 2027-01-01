# 코드 작성 가이드

core에 코드를 추가하거나 고칠 때 지키는 규칙입니다. 작업 절차는 [`guide.md`](guide.md)에 있습니다.

## 1. 서랍 고르기

| 서랍     | 넣는 것                                                                            | import해도 되는 서랍 | 쓰는 곳              |
| -------- | ---------------------------------------------------------------------------------- | -------------------- | -------------------- |
| `utils`  | 순수 함수. middleware(Edge)와 브라우저가 함께 쓰는 함수                            | 없음                 | 브라우저, 서버, Edge |
| `react`  | 범용 훅(상태 저장소, API에 기대지 않는 것)                                         | `utils`              | 브라우저             |
| `store`  | 로그인 상태, 약관 동의, 알림, 권한 저장소(zustand)                                 | `utils`              | 브라우저             |
| `api`    | axios 인스턴스, 인증 처리, 베이스 쿼리 훅, 도메인별 API 훅과 타입, `configureCore` | `store`, `utils`     | 브라우저, 서버       |
| `next`   | 서버 전용. 토큰 확인, Route Handler 로직, 서버 프리패치                            | 위의 모든 서랍       | 서버                 |
| `sentry` | Sentry 전송 전 정리 함수와 설정 값. `@sentry/nextjs`는 타입만 import               | 없음                 | 브라우저, 서버, Edge |
| `mocks`  | API 타입을 쓰는 테스트용 fixture                                                   | `api`(타입만)        | 테스트, Storybook    |

- 방향을 어기는 import는 ESLint가 막습니다. 막히면 공통으로 쓰는 타입이나 함수를 아래쪽 서랍(`utils` 쪽)으로 옮겨서 해결합니다.
- `next` 서랍은 서버 전용입니다. middleware나 브라우저에서 쓰는 함수는 `next`에 두지 않고 `utils`에 둡니다. 서랍 입구가 다시 export하는 모듈을 번들러가 따라 들어가기 때문입니다.
- 새 서랍을 만들지 않습니다. 정말 필요하면 김준열과 먼저 정하고, `package.json`의 `exports`, `vite.config.ts`의 `drawers`, `eslint.config.mjs`의 경계 규칙을 함께 고칩니다.

## 2. 폴더와 파일

FI-FE의 컨벤션을 그대로 따릅니다.

```
src/utils/
  index.ts                         서랍 입구. 여기서 export한 것만 앱이 쓸 수 있음
  formatViewCount/
    formatViewCount.ts             함수 하나당 폴더 하나, 파일 이름은 함수 이름
    formatViewCount.test.ts        테스트는 같은 폴더에
src/api/
  inquiry/                         도메인마다 폴더
    api/usePostInquiry.ts
    types/InquiryType.ts
```

- 앱이 써야 하는 것은 반드시 서랍 입구(`src/<서랍>/index.ts`)에서 export합니다. 앱은 서랍보다 깊은 경로로 import할 수 없습니다.
- core 안에서는 상대 경로로만 import합니다(`@/` 별칭 없음).
- 여러 곳에서 쓰는 대문자 상수는 별도 상수 파일로 분리합니다.
- 도메인 사이에 이름이 겹치는 export가 생기면 앞에 도메인 이름을 붙입니다. 예: `CommentFavoriteResult`, `PostFavoriteResult`

## 3. core에서 하지 않는 것

ESLint와 CI가 대부분 막지만, 이유를 알고 쓰는 게 좋습니다.

| 하지 않는 것                                | 이유와 대신 할 일                                                                                             |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `next-intl`, 화면 문구                      | 문구는 앱에 있습니다. 필요한 문구는 앱이 콜백 안에서 씁니다                                                   |
| `next/navigation`, `@/i18n/*`로 화면 이동   | 화면 이동은 앱 콜백으로 넘깁니다                                                                              |
| `@/components`, `@/app` 등 앱 코드 import   | core는 어느 앱이 자기를 쓰는지 모릅니다                                                                       |
| 토스트, 스낵바, 컨텍스트                    | 앱의 화면 반응입니다                                                                                          |
| `process.env`, `import.meta.env` 직접 읽기  | 공개 패키지에 값이 박힐 수 있습니다. 값은 앱이 `configureCore`나 인자로 넘깁니다                              |
| 서버 비밀 값, 내부 전용 로직, 실제 개인정보 | 공개 패키지라 회수할 수 없습니다                                                                              |
| 앱에만 있는 화면 전용 스토어 사용           | 필요한 값은 훅 인자로 받습니다                                                                                |
| `useMemo`, `useCallback` 수동 작성          | 빌드할 때 React Compiler가 처리합니다. 외부 라이브러리가 명시적으로 요구할 때만 쓰고 이유를 주석으로 남깁니다 |

## 4. API 훅 규칙

API 훅은 "서버와 무엇을 주고받는지"까지만 맡고, 화면 반응은 앱에 넘깁니다.

1. 훅 안에서 `useToast`, `useSnackBar`, `useTranslations`, `useRouter`, `usePathname`, `useSearchParams`를 쓰지 않습니다.
2. 데이터를 다루는 처리는 core 훅에 남깁니다. 캐시 무효화(`queryClient.invalidateQueries`)가 그 예입니다.
3. 뮤테이션 훅은 마지막 인자로 `options?: AppMutationOptions<TVariables, TData, TError>`를 받습니다. core 처리를 먼저 하고, 이어서 `options.onSuccess`, `options.onError`를 같은 인자로 호출합니다.
4. URL 값(검색어, 필터 등)이 필요하면 훅이 직접 읽지 않고 인자로 받습니다.
5. 화면 분기에만 쓰던 인자는 core 훅에서 빼고 앱 콜백 안으로 옮깁니다.
6. 서버 통신은 베이스 훅(`useAppQuery`, `useAppMutation`, `useAppInfiniteQuery`, `useAppCompositeInfiniteQuery`)으로만 합니다. axios 인스턴스를 직접 쓰지 않습니다.

```ts
// core: src/api/inquiry/api/usePostInquiry.ts
export const usePostInquiry = (
  options?: AppMutationOptions<FormData, ApiBaseResponseType<number>>
) => {
  const queryClient = useQueryClient();

  return useAppMutation<FormData, ApiBaseResponseType<number>>("auth", "/inquiries", "post", {
    ...options,
    onSuccess: (...args) => {
      queryClient.invalidateQueries({ queryKey: ["/inquiries/me"] });
      options?.onSuccess?.(...args);
    },
  });
};
```

```ts
// 앱: 화면 반응은 앱이 콜백으로 넘김
const { mutate } = usePostInquiry({
  onSuccess: ({ result }) => {
    addToast(t("submitSuccess"), "success");
    router.replace(`/mypage/inquiries/${result}`);
  },
  onError: () => addToast(t("submitError"), "error"),
});
```

베이스 훅과 `AppMutationOptions`는 FI-FE의 API 공통 틀을 옮기는 단계(1단계)에서 core에 들어옵니다. 그 전에는 `api` 서랍에 API 훅을 추가하지 않습니다.

## 5. 앱에서 받는 설정 값

서버 주소, 보호 라우트 판정, 세션 만료 시 로그인 주소처럼 앱마다 다른 값은 앱이 시작할 때 `configureCore`로 넘깁니다.

- core 코드는 이 값을 **쓰는 시점에** `getCoreConfig()`로 읽습니다. 모듈이 로드될 때 읽으면 아직 설정이 없을 수 있습니다.
- 새 설정 값이 필요하면 `CoreConfig` 타입에 필드를 추가하고, 두 앱의 `core.config.ts`도 함께 고쳐야 하니 김준열과 먼저 정합니다.

`configureCore`도 1단계에서 core에 들어옵니다.

## 6. 테스트

- 테스트 파일은 대상 코드와 같은 폴더에 `*.test.ts(x)`로 둡니다.
- FI-FE에서 코드를 옮겨 올 때는 그 코드의 테스트도 함께 옮깁니다.
- 테스트 안에서도 앱 코드와 앱의 mock 데이터를 import하지 않습니다. 필요한 값은 core의 `mocks` 서랍이나 테스트 파일 안에 둡니다.
- `server-only`는 Jest에서 빈 모듈로 바뀝니다(`jest.config.cjs`).

## 7. 쓰는 방법이 바뀌는 변경 (이름, 인자, 반환값 변경이나 삭제)

두 앱이 각자 버전을 올리므로, 한 번에 바꾸면 버전을 올리는 순간 앱 빌드가 깨집니다. 아래 순서로 나눠서 합니다.

1. 새 함수나 새 인자를 **추가**합니다. 옛것은 그대로 두고, 옛것에 `@deprecated` TSDoc으로 대신 쓸 것을 적어 배포합니다.
2. 두 앱이 새것으로 옮깁니다.
3. 옛것을 지우는 PR을 올립니다.

## 8. 변경 기록 종류 고르기

| 종류               | 언제                                   | 예                             |
| ------------------ | -------------------------------------- | ------------------------------ |
| `patch`            | 쓰는 방법은 그대로이고 동작만 고침     | 버그 수정, 내부 리팩터링       |
| `minor`            | 새 기능을 추가함. 기존 사용법은 그대로 | 새 함수, 새 훅, 새 서랍 export |
| `major`            | 쓰는 방법이 바뀌거나 지워짐            | 7절의 3번(옛것 삭제)           |
| 빈 기록(`--empty`) | 배포할 코드 변경이 없음                | 문서, CI, 설정                 |

- 지금은 `0.x` 버전이라 `major`를 고르면 `1.0.0`이 됩니다. 1.0 전에는 7절의 삭제도 `minor`로 하고, PR 본문에 "사용법 변경"이라고 적습니다.
- 변경 기록 내용은 앱 개발자가 읽고 이해할 수 있게 한 문장으로 씁니다. 예: "utils에 formatViewCount를 추가합니다."

## 9. 주석

[`tsdoc-guide.md`](tsdoc-guide.md)를 따릅니다. core는 앱 개발자가 IDE에서 마우스를 올려 보는 경우가 많으니, export하는 함수와 훅에는 반드시 TSDoc을 씁니다. 빌드 결과의 타입 파일(`.d.ts`)에 주석이 그대로 들어갑니다.
