import useAppMutation from "../../_base/query/useAppMutation";
import { useQueryClient } from "@tanstack/react-query";

/**
 * 알림을 모두 삭제한다. 성공하면 알림 목록과 안 읽은 알림 캐시를 무효화한다. 화면 반응은 `mutate`의
 * 콜백으로 넘긴다.
 *
 * @example
 * ```ts
 * const { mutate: deleteAllNotifications } = useNotificationDeleteAll();
 *
 * deleteAllNotifications({});
 * ```
 */
export const useNotificationDeleteAll = () => {
  const queryClient = useQueryClient();

  return useAppMutation("auth", "/notifications/all", "delete", {
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notificationList"] });
    },
  });
};
