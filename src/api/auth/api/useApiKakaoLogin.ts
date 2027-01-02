import type { KakaoLoginResponseType } from "../types/KakaoLoginResponseType";
import { useApiSocialLogin } from "./useApiSocialLogin";

interface KakaoRequestType {
  code: string;
  environment: string;
  privacyPolicyAgreed?: boolean;
  termsOfServiceAgreed?: boolean;
  contentPolicyAgreed?: boolean;
  marketingConsent?: boolean;
}

/**
 * 카카오 인가 코드로 로그인한다. 사용자 캐시와 로그인 상태를 확정한 뒤 성공으로 끝난다.
 *
 * @example
 * ```ts
 * const { mutate: login } = useApiKakaoLogin();
 *
 * login({ code, environment }, { onError: showLoginError });
 * ```
 */
export const useApiKakaoLogin = () =>
  useApiSocialLogin<KakaoRequestType, KakaoLoginResponseType>("kakao");
