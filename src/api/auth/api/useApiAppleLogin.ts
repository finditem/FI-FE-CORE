import type { AppleLoginResponseType } from "../types/AppleLoginResponseType";
import { useApiSocialLogin } from "./useApiSocialLogin";

interface AppleRequestType {
  code: string;
  environment: string;
}

/**
 * 애플 인가 코드로 로그인한다. 사용자 캐시와 로그인 상태를 확정한 뒤 성공으로 끝난다.
 *
 * @example
 * ```ts
 * const { mutate: login } = useApiAppleLogin();
 *
 * login({ code, environment }, { onError: showLoginError });
 * ```
 */
export const useApiAppleLogin = () =>
  useApiSocialLogin<AppleRequestType, AppleLoginResponseType>("apple");
