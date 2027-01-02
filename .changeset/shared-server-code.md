---
"@finditem/core": minor
---

next 서랍에 공공데이터와 VWorld 프록시 Route Handler(`publicFoundRouteGET`, `publicLostRouteGET`, `vworldRouteGET`)를, api 서랍에 `useVWorldAddressSearch`와 관련 타입을 추가합니다. Sentry 정리 함수와 설정 값을 담은 sentry 서랍을 새로 추가하고, 선택 peer인 `@sentry/nextjs`의 범위를 11 이상으로 좁힙니다. FI-FE의 같은 코드를 옮긴 것입니다.
