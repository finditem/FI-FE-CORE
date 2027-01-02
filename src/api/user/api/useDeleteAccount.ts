import useAppMutation from "../../_base/query/useAppMutation";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import type { DeleteAccountType } from "../types/DeleteAccountType";

/**
 * 회원 탈퇴를 요청한다.
 *
 * @remarks
 * - 앱의 로그인 상태와 캐시는 정리하지 않는다.
 *
 * @example
 * ```ts
 * const { mutate: deleteAccount } = useDeleteAccount();
 *
 * deleteAccount({ reasons: ["NOT_USING"] }, { onSuccess: moveToHome });
 * ```
 */
export const useDeleteAccount = () => {
  return useAppMutation<DeleteAccountType, ApiBaseResponseType<null>, ApiBaseResponseType<null>>(
    "auth",
    "/users/me",
    "delete",
    undefined,
    { sendDeleteBody: true }
  );
};
