import useAppQuery from "../../_base/query/useAppQuery";
import type { PreferredLanguageResponse } from "../types/PreferredLanguageType";

export const PREFERRED_LANGUAGE_QUERY_KEY = ["preferred-language"] as const;

/**
 * 계정에 저장된 선호 언어를 조회한다.
 *
 * @remarks
 * - 한 번 받은 값은 다시 조회하지 않는다. 바꿀 때는 `usePatchPreferredLanguage`가 캐시를 갱신한다.
 *
 * @param enabled - 조회할지 여부 (default: true)
 *
 * @example
 * ```ts
 * const { data } = useGetPreferredLanguage(isLoggedIn);
 * ```
 */
export const useGetPreferredLanguage = (enabled = true) => {
  return useAppQuery<PreferredLanguageResponse>(
    "auth",
    PREFERRED_LANGUAGE_QUERY_KEY,
    "/users/me/preferred-language",
    {
      enabled,
      staleTime: Infinity,
      gcTime: Infinity,
    }
  );
};
