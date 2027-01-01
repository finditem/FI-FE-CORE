import useAppMutation from "../../_base/query/useAppMutation";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import type { CheckCodeResponseType } from "../types/CheckCodeResponseType";
import { AxiosError } from "axios";

/**
 * 이메일로 받은 인증 번호를 확인한다.
 *
 * @example
 * ```ts
 * const { mutate: checkCode } = useApiCheckCode();
 *
 * checkCode({ email, code }, { onSuccess: showVerified });
 * ```
 */
export const useApiCheckCode = () => {
  return useAppMutation<
    { email: string; code: string },
    CheckCodeResponseType,
    AxiosError<ApiBaseResponseType<null>>
  >("public", "/auth/email/verify", "post");
};
