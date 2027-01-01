import useAppMutation from "../../_base/query/useAppMutation";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import { AxiosError } from "axios";

/**
 * 회원가입에 쓸 인증 번호를 이메일로 보낸다.
 *
 * @example
 * ```ts
 * const { mutate: sendEmail } = useApiSendEmail();
 *
 * sendEmail({ email }, { onSuccess: startTimer });
 * ```
 */
export const useApiSendEmail = () => {
  return useAppMutation<
    { email: string },
    ApiBaseResponseType<null>,
    AxiosError<ApiBaseResponseType<null>>
  >("public", "/auth/email/send-code", "post");
};
