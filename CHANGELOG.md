# @finditem/core

## 0.3.0

### Minor Changes

- f1ba419: api에 로그인과 회원가입 도메인을 추가합니다. 이메일 인증과 닉네임 확인 훅(useApiSendEmail, useApiCheckCode, useApiCheckNickname), 회원가입과 비밀번호 찾기 훅(useApiSignUp, useApiFindPw), 로그인과 로그아웃 훅(useApiEmailLogin, useApiKakaoLogin, useApiAppleLogin, useApiLogout), 요청·응답 타입입니다. FI-FE의 같은 코드를 옮긴 것입니다.
- 810cabd: api에 채팅 메시지 도메인을 추가합니다. 메시지 조회와 읽음 처리, 사진 전송 훅(useChatMessages, useReadMessage, useSendImage), 번역 훅(usePostMessageTranslation, useGetChatTranslationUsage), 메시지 캐시 함수(addMessageToCache, removeMessageFromCache, replaceMessageInCache), 요청·응답 타입입니다. FI-FE의 같은 코드를 옮긴 것입니다.
- 2483fcd: api에 채팅방 도메인을 추가합니다. 채팅방 조회 훅(useChatList, useChatRoom, useGetChatRoom), 나가기와 찾기 완료 훅(useLeaveChatRoom, usePostFindCompletion), 채팅 소켓(useChatSocket, sendChatSocketMessage, disconnectChatSocket), 요청·응답 타입입니다. FI-FE의 같은 코드를 옮긴 것입니다.
- bed99fd: api에 댓글 도메인을 추가합니다. 조회 훅(useGetPostsComments, useGetRepliesPostsComments), 등록과 삭제 훅(usePostPostsComments, useDeleteComment), 좋아요 훅(usePostLikeComment, useDeleteLikeComment), 댓글 요청·응답 타입입니다. FI-FE의 같은 코드를 옮긴 것이며, 등록과 삭제 훅은 캐시 처리만 하고 화면 반응은 options로 받습니다.
- 7536ba5: api에 지도 도메인을 추가합니다. 마커와 게시글 조회 훅(useGetMarker, useRecentFound, useMapPostSummary, useSearchLocation), 장소 조회 훅(useSearchLocationPlaces, usePlaceSummary, useNearbyPosts, useNearbyPostMarkers), 장소 찜 훅(usePlaceFavorite), isMarkerFetchDisabledByZoom 함수, 요청·응답 타입입니다. FI-FE의 같은 코드를 옮긴 것입니다.
- 85d9d38: api에 공지 댓글 도메인을 추가합니다. 조회 훅(useGetNoticeComment, useGetRepliesNoticeComment), 등록과 삭제 훅(usePostNoticeComment, useDeleteNoticeComment), 좋아요 훅(usePostNoticeCommentLike, useDeleteNoticeCommentLike), 요청·응답 타입입니다. FI-FE의 같은 코드를 옮긴 것이며, 등록, 삭제, 좋아요 훅은 캐시 처리만 하고 화면 반응은 options로 받습니다.
- 7c743f5: api에 공지 도메인을 추가합니다. 조회 훅(useGetNotices, useGetNoticeDetail), 추천 훅(usePostNoticeLike, useDeleteNoticeLike), 삭제 훅(useDeleteNotice), 공지 분류와 정렬, 응답 타입입니다. FI-FE의 같은 코드를 옮긴 것이며, 추천과 삭제 훅은 캐시 처리만 하고 화면 반응은 options로 받습니다.
- c0a9cbd: api에 알림 도메인을 추가합니다. 조회 훅(useNotificationList, useNotificationUnreadList, useGetNotificationSetting), 읽음과 삭제, 설정 변경 훅(useNotificationRead, useNotificationDelete, useNotificationDeleteAll, usePutNotificationSetting), 실시간 알림 연결(useNotificationSSE, connectNotificationSSE, disconnectNotificationSSE, setNotificationSSEHandlers), 알림 타입과 REFERENCE_TYPE 상수입니다. FI-FE의 같은 코드를 옮긴 것입니다.
- 909440e: api에 게시글 도메인을 추가합니다. 조회 훅(useGetPosts, useGetDetailPost, useGetMetaData, useGetPostTranslation, useGetSearchKeyword, useGetSimilar)과 등록·수정·삭제 훅(usePostPosts, usePutPost, usePutPostStatus, useDeleteDetailPost, usePostFavorites, useDeletePostFavorites), 게시글 응답·요청 타입, 수정 횟수 제한 상수(POST_EDIT_RATE_LIMIT_CODE, POST_EDIT_LIMIT_COUNT), 공통 타입(CategoryType, PostType, ItemStatus, PreferredLanguage)입니다. FI-FE의 같은 코드를 옮긴 것이며, 등록·수정·삭제 훅은 토스트와 화면 이동 없이 캐시 처리만 하고 화면 반응은 options로 받습니다.
- 78675b7: api에 신고와 차단 도메인을 추가합니다. 조회 훅(useGetBlockUser, useGetReportById, useGetUserReports), 신고와 차단 훅(useReport, useBlock, useDeleteBlockUser), 요청·응답 타입, 신고 공통 타입(ReportStatus, ReportTargetType, ReportType, ReportFilterStatus)입니다. FI-FE의 같은 코드를 옮긴 것이며, useReport와 useBlock은 캐시 처리만 하고 화면 반응은 options로 받습니다.
- db1b704: api에 후기 도메인을 추가합니다. 조회 훅(useGetMyReviews, useGetReview), 숨기기와 등록 훅(useHideReview, usePostReview), 후기 요청·응답 타입입니다. FI-FE의 같은 코드를 옮긴 것이며, 숨기기와 등록 훅은 캐시 처리만 하고 화면 반응은 options로 받습니다.
- b07d2e8: next 서랍에 공공데이터와 VWorld 프록시 Route Handler(`publicFoundRouteGET`, `publicLostRouteGET`, `vworldRouteGET`)를, api 서랍에 `useVWorldAddressSearch`와 관련 타입을 추가합니다. Sentry 정리 함수와 설정 값을 담은 sentry 서랍을 새로 추가하고, 선택 peer인 `@sentry/nextjs`의 범위를 11 이상으로 좁힙니다. FI-FE의 같은 코드를 옮긴 것입니다.
- 27cc1a5: api에 사용자 도메인을 추가합니다. 내 정보와 프로필 훅(useGetUsersMe, useGetUsersMeTemperature, usePatchProfile, useGetUserProfileById), 마이페이지 목록 훅(useGetUsersMePosts, useGetUserComments, useGetUserActivity, useGetUserMeFavorites, useGetUserMeFavoritePlaces), 계정 훅(usePostVerifyPassword, usePostChangePassword, usePatchKakaoTerms, useDeleteAccount), 선호 언어 훅(useGetPreferredLanguage, usePatchPreferredLanguage), 요청·응답 타입입니다. FI-FE의 같은 코드를 옮긴 것입니다.
- b4d3d4e: api에 웹 푸시 함수(isWebPushSupported, registerWebPushServiceWorker, syncWebPushSubscription, unsubscribeWebPushFromServer)를 추가합니다. FI-FE의 같은 코드를 옮긴 것입니다.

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
