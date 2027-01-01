---
"@finditem/core": minor
---

api에 공지 댓글 도메인을 추가합니다. 조회 훅(useGetNoticeComment, useGetRepliesNoticeComment), 등록과 삭제 훅(usePostNoticeComment, useDeleteNoticeComment), 좋아요 훅(usePostNoticeCommentLike, useDeleteNoticeCommentLike), 요청·응답 타입입니다. FI-FE의 같은 코드를 옮긴 것이며, 등록, 삭제, 좋아요 훅은 캐시 처리만 하고 화면 반응은 options로 받습니다.
