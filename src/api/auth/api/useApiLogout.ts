import useAppMutation from "../../_base/query/useAppMutation";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";

/**
 * 서버에 로그아웃을 요청한다.
 *
 * @remarks
 * - 앱의 로그인 상태와 캐시는 정리하지 않는다. 성공한 뒤 `resetClientSession`을 부른다.
 *
 * @example
 * ```ts
 * const { mutateAsync: logout } = useApiLogout();
 *
 * await logout();
 * resetClientSession();
 * ```
 */
export const useApiLogout = () => {
  return useAppMutation<void, ApiBaseResponseType<null>, ApiBaseResponseType<null>>(
    "auth",
    "/auth/logout",
    "post"
  );
};
