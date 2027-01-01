import useAppMutation from "../../_base/query/useAppMutation";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import { AxiosError } from "axios";

interface ApiPostVerifyPasswordType {
  currentPassword: string;
}

/**
 * 로그인한 사용자의 현재 비밀번호가 맞는지 확인한다.
 *
 * @example
 * ```ts
 * const { mutate: verifyPassword } = usePostVerifyPassword();
 *
 * verifyPassword({ currentPassword }, { onSuccess: showNextStep });
 * ```
 */
export const usePostVerifyPassword = () => {
  return useAppMutation<
    ApiPostVerifyPasswordType,
    ApiBaseResponseType<string>,
    AxiosError<ApiBaseResponseType<null>>
  >("auth", "/users/me/password/verify", "post");
};
