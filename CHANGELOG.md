# @finditem/core

## 0.2.0

### Minor Changes

- 9ce1eda: api에 문의 도메인을 추가합니다. usePostInquiry, useGetUserInquiries, useGetUserInquiryById, usePostUserInquiry와 문의 응답·요청 타입, 문의 상태 타입(InquiryStatus, InquiryTargetType, InquiryType, InquiryFilterStatus)입니다. FI-FE의 같은 코드를 옮긴 것이며, 등록 훅은 토스트와 화면 이동 없이 캐시 무효화만 하고 화면 반응은 options로 받습니다.
- 3461d27: react에 useClickOutside, useGeolocationPermissionGranted, useHorizontalDragScroll, useInfiniteScroll, useObjectURLs, useModalLockAndEsc, useModalBackdrop, usePopoverOutsideClose, usePopoverPosition을 추가합니다. FI-FE의 같은 코드를 옮긴 것입니다.
- b5353fa: store에 useAuthStore, useAgreeStore, useNotificationStore, usePermissionStore, NOTIFICATION_TYPE을 추가합니다. api에 configureCore, axios 인스턴스와 인증 세션 처리, 베이스 쿼리 훅(useAppQuery, useAppMutation, useAppInfiniteQuery, useAppCompositeInfiniteQuery, useAxios), 공통 응답 타입, completeLogin, 인증 이벤트 상수, 내 정보 타입을 추가합니다. next에 hasValidToken과 인증 Route Handler(access-token, session)를 추가합니다. FI-FE의 같은 코드를 옮긴 것입니다.
- 0571198: utils에 isValidCallbackUrl, getLoginRedirectPath, createOAuthState, verifyOAuthState, getNotificationToastSeenAt, saveNotificationToastSeenAt, clearNotificationToastSeenAt, clearAuthCookies를 추가합니다. FI-FE의 같은 코드를 옮긴 것입니다.
- 66e39b7: utils에 cn, parseDateString, formatChatTime을 추가합니다. FI-FE의 같은 코드를 옮긴 것입니다.
- 647aab9: utils에 formatYmd, parseYmd, formatYmdLabel, getDistanceMeters, normalizeEnumValue, retryBackoffController를 추가합니다. FI-FE의 같은 코드를 옮긴 것입니다.
- d5a49c2: utils에 buildErrorMap, formatDate, formatKoreanDate, getDateKey, getDateRangeLabel, formatMetadataAddress, formatMetadataKeyword와 ToastType, RelativeDateLabels 타입을 추가합니다. FI-FE의 같은 코드를 옮긴 것입니다.
- f76cc3f: utils에 fileInputHandler, resizeImage, textareaAutoResize, textareaSubmitKeyHandler, highlightText, getImageLayout, getSpecialLayoutGroups를 추가합니다. FI-FE의 같은 코드를 옮긴 것입니다.
- 9c74e4a: utils에 getServerMapLevel, getMapZoomByRadius와 Radius 타입을 추가합니다. FI-FE의 같은 코드를 옮긴 것입니다.

## 0.1.0

### Minor Changes

- d67f867: utils 서랍에 parseNumber, formatViewCount, formatCappedNumber를 추가합니다. FI-FE의 같은 함수를 그대로 옮긴 것입니다.
