---
"@finditem/core": minor
---

api에 신고와 차단 도메인을 추가합니다. 조회 훅(useGetBlockUser, useGetReportById, useGetUserReports), 신고와 차단 훅(useReport, useBlock, useDeleteBlockUser), 요청·응답 타입, 신고 공통 타입(ReportStatus, ReportTargetType, ReportType, ReportFilterStatus)입니다. FI-FE의 같은 코드를 옮긴 것이며, useReport와 useBlock은 캐시 처리만 하고 화면 반응은 options로 받습니다.
