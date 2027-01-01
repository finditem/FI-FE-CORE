import useAppMutation from "../../_base/query/useAppMutation";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import type { ApiSignUpType } from "../types/ApiSignUpType";
import type { SignUpResponseType } from "../types/SignUpResponseType";
import { AxiosError } from "axios";

/**
 * 이메일로 회원가입한다. 로그인 전이거나 세션이 끝난 상태에서도 요청한다.
 *
 * @example
 * ```ts
 * const { mutate: signUp } = useApiSignUp();
 *
 * signUp(formData, { onSuccess: goToLogin });
 * ```
 */
export const useApiSignUp = () => {
  return useAppMutation<ApiSignUpType, SignUpResponseType, AxiosError<ApiBaseResponseType<null>>>(
    "public",
    "auth/signup",
    "post"
  );
};
