---
"@finditem/core": minor
---

api에 댓글 도메인을 추가합니다. 조회 훅(useGetPostsComments, useGetRepliesPostsComments), 등록과 삭제 훅(usePostPostsComments, useDeleteComment), 좋아요 훅(usePostLikeComment, useDeleteLikeComment), 댓글 요청·응답 타입입니다. FI-FE의 같은 코드를 옮긴 것이며, 등록과 삭제 훅은 캐시 처리만 하고 화면 반응은 options로 받습니다.
