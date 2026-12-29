---
"@finditem/core": minor
---

api에 게시글 도메인을 추가합니다. 조회 훅(useGetPosts, useGetDetailPost, useGetMetaData, useGetPostTranslation, useGetSearchKeyword, useGetSimilar)과 등록·수정·삭제 훅(usePostPosts, usePutPost, usePutPostStatus, useDeleteDetailPost, usePostFavorites, useDeletePostFavorites), 게시글 응답·요청 타입, 수정 횟수 제한 상수(POST_EDIT_RATE_LIMIT_CODE, POST_EDIT_LIMIT_COUNT), 공통 타입(CategoryType, PostType, ItemStatus, PreferredLanguage)입니다. FI-FE의 같은 코드를 옮긴 것이며, 등록·수정·삭제 훅은 토스트와 화면 이동 없이 캐시 처리만 하고 화면 반응은 options로 받습니다.
