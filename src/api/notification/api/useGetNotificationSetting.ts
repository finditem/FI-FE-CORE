import useAppQuery from "../../_base/query/useAppQuery";
import { GetNotificationSetting } from "../types/notificationSettingType";

/**
 * 내 알림 설정을 조회한다.
 *
 * @param options - `enabled`를 `false`로 넘기면 조회하지 않는다. 로그인 전에는 `false`로 넘긴다.
 *
 * @example
 * ```ts
 * const { data: setting } = useGetNotificationSetting({ enabled: isAuthenticated });
 * ```
 */
export const useGetNotificationSetting = (options?: { enabled?: boolean }) => {
  return useAppQuery<GetNotificationSetting, unknown>(
    "auth",
    ["/notifications/settings"],
    "/notifications/settings",
    options
  );
};
