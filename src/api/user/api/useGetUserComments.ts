import useAppInfiniteQuery from "../../_base/query/useAppInfiniteQuery";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import { useAuthStore } from "../../../store/useAuthStore/useAuthStore";
import type {
  CommentItem,
  MypageCommentsResponseType,
  SimpleSortType,
} from "../types/MypageCommentsResponseType";
import { InfiniteData, keepPreviousData } from "@tanstack/react-query";

interface CommentsParams {
  startDate?: string | null;
  endDate?: string | null;
  keyword?: string;
  sort?: SimpleSortType;
  size?: number;
}

/**
 * 내가 쓴 댓글을 이어서 조회한다.
 *
 * @remarks
 * - `startDate`와 `endDate`는 둘 다 있어야 기간으로 조회한다.
 *
 * @param params - 정렬, 기간, 검색어 등 조회 조건
 *
 * @example
 * ```ts
 * const { data: comments, fetchNextPage } = useGetUserComments({ sort: "OLDEST" });
 * ```
 */
export const useGetUserComments = ({
  startDate,
  endDate,
  keyword,
  sort = "LATEST",
  size = 10,
}: CommentsParams) => {
  const isAuthInitialized = useAuthStore((state) => state.isAuthInitialized);

  const queryParams = new URLSearchParams();

  if (startDate && endDate) {
    queryParams.set("startDate", startDate);
    queryParams.set("endDate", endDate);
  }
  if (keyword) queryParams.set("keyword", keyword);
  if (sort) queryParams.set("sort", sort);
  queryParams.set("size", size.toString());

  return useAppInfiniteQuery<MypageCommentsResponseType, ApiBaseResponseType<null>, CommentItem[]>(
    "auth",
    ["/users/me/comments", startDate, endDate, sort, keyword],
    `/users/me/comments?${queryParams}`,
    {
      placeholderData: keepPreviousData,
      getNextPageParam: (lastPage) => lastPage.result.nextCursor ?? undefined,
      select: (data: InfiniteData<MypageCommentsResponseType>) =>
        data.pages.flatMap((page) => page.result.comments),
      enabled: isAuthInitialized,
    }
  );
};
