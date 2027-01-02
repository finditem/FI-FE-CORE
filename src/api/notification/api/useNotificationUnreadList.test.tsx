import { renderHook } from "@testing-library/react";
import useAppQuery from "../../_base/query/useAppQuery";
import { useNotificationUnreadList } from "./useNotificationUnreadList";
import type { NotificationListItem, NotificationListResponse } from "../types/notificationListType";

jest.mock("../../_base/query/useAppQuery", () => ({ __esModule: true, default: jest.fn() }));

const MOCK_ALERT_NOTIFICATION_REVIEW_ITEM: NotificationListItem = {
  notificationId: 2,
  type: "REVIEW",
  title: "새로운 후기가 도착했어요.",
  message: "후기 내용입니다.",
  referenceType: "REVIEW",
  referenceId: 1,
  isRead: false,
  createdAt: "2026-01-15T10:00:00.000Z",
  roomId: 0,
};

const MOCK_ALERT_NOTIFICATION_UNREAD_MIXED_RESPONSE: NotificationListResponse = {
  isSuccess: true,
  code: "200",
  message: "OK",
  result: {
    content: [
      MOCK_ALERT_NOTIFICATION_REVIEW_ITEM,
      { ...MOCK_ALERT_NOTIFICATION_REVIEW_ITEM, notificationId: 3, isRead: true },
    ],
    nextCursor: 3,
    hasNext: true,
  },
};

it("목록 무효화에 함께 걸리는 키로 unreadOnly 조회를 요청하고, 읽은 알림을 걸러 반환한다", () => {
  renderHook(() => useNotificationUnreadList(true));

  const [apiType, queryKey, url, options] = jest.mocked(useAppQuery).mock.calls[0];
  expect(apiType).toBe("auth");
  expect(queryKey).toEqual(["notificationList", "unreadOnly"]);
  expect(url).toBe("/notifications?unreadOnly=true");
  expect(options?.enabled).toBe(true);

  const select = options?.select as (data: unknown) => unknown;
  expect(select(MOCK_ALERT_NOTIFICATION_UNREAD_MIXED_RESPONSE)).toEqual({
    items: [MOCK_ALERT_NOTIFICATION_REVIEW_ITEM],
    hasNext: true,
  });
});
