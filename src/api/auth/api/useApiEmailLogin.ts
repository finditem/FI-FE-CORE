import useAppMutation from "../../_base/query/useAppMutation";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import { AxiosError } from "axios";

interface ApiEmailLoginType {
  email: string;
  password: string;
}

interface EmailLoginResponseType extends ApiBaseResponseType<{
  userId: string;
  temporaryPassword: boolean;
}> {}

/**
 * 이메일과 비밀번호로 로그인을 요청한다.
 *
 * @remarks
 * - 사용자 캐시와 로그인 상태는 확정하지 않는다. 성공한 뒤 `completeLogin`을 부른다.
 *
 * @example
 * ```ts
 * const { mutateAsync: login } = useApiEmailLogin();
 *
 * const { result } = await login({ email, password });
 * await completeLogin(queryClient, !result.temporaryPassword);
 * ```
 */
export const useApiEmailLogin = () => {
  return useAppMutation<
    ApiEmailLoginType,
    EmailLoginResponseType,
    AxiosError<ApiBaseResponseType<null>>
  >("auth", "auth/login", "post");
};
