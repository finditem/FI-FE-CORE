---
"@finditem/core": minor
---

store에 useAuthStore, useAgreeStore, useNotificationStore, usePermissionStore, NOTIFICATION_TYPE을 추가합니다. api에 configureCore, axios 인스턴스와 인증 세션 처리, 베이스 쿼리 훅(useAppQuery, useAppMutation, useAppInfiniteQuery, useAppCompositeInfiniteQuery, useAxios), 공통 응답 타입, completeLogin, 인증 이벤트 상수, 내 정보 타입을 추가합니다. next에 hasValidToken과 인증 Route Handler(access-token, session)를 추가합니다. FI-FE의 같은 코드를 옮긴 것입니다.
