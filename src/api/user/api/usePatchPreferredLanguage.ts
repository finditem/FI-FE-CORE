import { useQueryClient } from "@tanstack/react-query";
import useAppMutation from "../../_base/query/useAppMutation";
import type {
  PreferredLanguageResponse,
  PreferredLanguageUpdateRequest,
} from "../types/PreferredLanguageType";
import { PREFERRED_LANGUAGE_QUERY_KEY } from "./useGetPreferredLanguage";

/**
 * 선호 언어를 저장하고 `useGetPreferredLanguage`의 캐시를 응답으로 바꾼다.
 *
 * @example
 * ```ts
 * const { mutate: patchLanguage } = usePatchPreferredLanguage();
 *
 * patchLanguage({ preferredLanguage: "EN" });
 * ```
 */
export const usePatchPreferredLanguage = () => {
  const queryClient = useQueryClient();

  return useAppMutation<PreferredLanguageUpdateRequest, PreferredLanguageResponse>(
    "auth",
    "/users/me/preferred-language",
    "patch",
    {
      onSuccess: (response) => {
        queryClient.setQueryData(PREFERRED_LANGUAGE_QUERY_KEY, response);
      },
    }
  );
};
