import useAppInfiniteQuery from "../../_base/query/useAppInfiniteQuery";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import { useAuthStore } from "../../../store/useAuthStore/useAuthStore";
import type {
  ActivityGroupItemType,
  ActivityType,
  MypageActivityResponse,
} from "../types/MypageActivityResponse";
import { InfiniteData, keepPreviousData } from "@tanstack/react-query";

interface useGetUserActivityParams {
  type?: ActivityType;
  startDate?: string | null;
  endDate?: string | null;
  keyword?: string;
  size?: number;
}

/**
 * 내 활동 내역을 날짜별로 묶어 이어서 조회한다.
 *
 * @remarks
 * - `startDate`와 `endDate`는 둘 다 있어야 기간으로 조회한다.
 *
 * @param params - 활동 종류, 기간, 검색어 등 조회 조건
 *
 * @example
 * ```ts
 * const { data: groups, fetchNextPage } = useGetUserActivity({ type: "POST" });
 * ```
 */
export const useGetUserActivity = ({
  type,
  startDate,
  endDate,
  keyword,
  size = 10,
}: useGetUserActivityParams) => {
  const isAuthInitialized = useAuthStore((state) => state.isAuthInitialized);

  const queryParams = new URLSearchParams();
  if (keyword) queryParams.set("keyword", keyword);
  if (type) queryParams.set("type", type);
  if (startDate && endDate) {
    queryParams.set("startDate", startDate);
    queryParams.set("endDate", endDate);
  }

  queryParams.set("size", size.toString());
  return useAppInfiniteQuery<
    MypageActivityResponse,
    ApiBaseResponseType<null>,
    ActivityGroupItemType[]
  >(
    "auth",
    ["/users/me/activities", type, startDate, endDate, keyword],
    `/users/me/activities?${queryParams}`,
    {
      placeholderData: keepPreviousData,
      getNextPageParam: (lastPage) => lastPage.result.nextCursor ?? undefined,
      select: (data: InfiniteData<MypageActivityResponse>) =>
        data.pages.flatMap((page) => page.result.activities),
      enabled: isAuthInitialized,
    }
  );
};
