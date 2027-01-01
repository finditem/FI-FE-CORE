import useAppMutation from "../../_base/query/useAppMutation";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import type { ApiFindPwType } from "../types/ApiFindPwType";
import { AxiosError } from "axios";

/**
 * 비밀번호 찾기를 요청한다.
 *
 * @example
 * ```ts
 * const { mutate: findPassword } = useApiFindPw();
 *
 * findPassword({ email });
 * ```
 */
export const useApiFindPw = () => {
  return useAppMutation<
    ApiFindPwType,
    ApiBaseResponseType<null>,
    AxiosError<ApiBaseResponseType<null>>
  >("public", "/auth/reset/request", "post");
};
