import { renderHook } from "@testing-library/react";
import useAppInfiniteQuery from "../../_base/query/useAppInfiniteQuery";
import { useNotificationList } from "./useNotificationList";
import type { NotificationListItem } from "../types/notificationListType";

jest.mock("../../_base/query/useAppInfiniteQuery", () => ({
  __esModule: true,
  default: jest.fn(),
}));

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

it("후기 필터를 REVIEW로 요청하고 응답의 알림을 펼쳐 반환한다", () => {
  jest.mocked(useAppInfiniteQuery).mockReturnValue({
    data: [MOCK_ALERT_NOTIFICATION_REVIEW_ITEM],
  } as unknown as ReturnType<typeof useAppInfiniteQuery>);

  const { result } = renderHook(useNotificationList, { initialProps: "review" });

  expect(useAppInfiniteQuery).toHaveBeenCalledWith(
    "auth",
    ["notificationList", "review"],
    "/notifications?notificationType=REVIEW",
    expect.any(Object)
  );
  expect(result.current.data).toEqual([MOCK_ALERT_NOTIFICATION_REVIEW_ITEM]);
});
