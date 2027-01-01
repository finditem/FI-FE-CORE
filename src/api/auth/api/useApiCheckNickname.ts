import useAppQuery from "../../_base/query/useAppQuery";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import { AxiosError } from "axios";

/**
 * 쓸 수 있는 닉네임인지 확인한다. 쓸 수 없는 닉네임이면 요청이 에러로 끝난다.
 *
 * @remarks
 * - 값이 바뀔 때마다 요청하므로, 입력 중인 값이 아니라 확인 버튼을 누른 값을 넘긴다.
 *
 * @param nickname - 확인할 닉네임. 비어 있으면 요청하지 않는다.
 *
 * @example
 * ```ts
 * const { isSuccess, isError } = useApiCheckNickname(submittedNickname);
 * ```
 */
export const useApiCheckNickname = (nickname: string) => {
  return useAppQuery<ApiBaseResponseType<null>, AxiosError<ApiBaseResponseType<null>>>(
    "public",
    ["/auth/check-nickname", nickname],
    `/auth/check-nickname?nickname=${nickname}`,
    {
      enabled: !!nickname,
      retry: false,
    }
  );
};
