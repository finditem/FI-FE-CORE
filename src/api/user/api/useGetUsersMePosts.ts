import type { MypagePostsResponseType } from "../types/MypagePostsResponseType";
import useAppInfiniteQuery from "../../_base/query/useAppInfiniteQuery";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import type { CategoryType, ItemStatus, PostType } from "../../post/types/ItemType";
import type { PostItem, SortFilterValue } from "../../post/types/PostItemType";
import { useAuthStore } from "../../../store/useAuthStore/useAuthStore";
import { InfiniteData, keepPreviousData } from "@tanstack/react-query";

interface useGetUsersMePostsParams {
  postType?: PostType;
  postStatus?: ItemStatus;
  category?: CategoryType;
  sortType?: SortFilterValue;
  startDate?: string | null;
  endDate?: string | null;
  keyword?: string;
  size?: number;
}

/**
 * 내가 쓴 게시글을 이어서 조회한다.
 *
 * @remarks
 * - `startDate`와 `endDate`는 둘 다 있어야 기간으로 조회한다.
 * - `sortType`은 쿼리 키에만 쓰이고 서버로 보내지 않는다.
 *
 * @param params - 게시글 종류와 상태, 기간, 검색어 등 조회 조건
 *
 * @example
 * ```ts
 * const { data: posts, fetchNextPage } = useGetUsersMePosts({ postType: "LOST" });
 * ```
 */
export const useGetUsersMePosts = ({
  postType,
  postStatus,
  category,
  sortType = "LATEST",
  startDate,
  endDate,
  keyword,
  size = 10,
}: useGetUsersMePostsParams) => {
  const isAuthInitialized = useAuthStore((state) => state.isAuthInitialized);

  const queryParams = new URLSearchParams();

  if (postType) queryParams.set("postType", postType);
  if (postStatus) queryParams.set("postStatus", postStatus);
  if (category) queryParams.set("category", category);
  if (startDate && endDate) {
    queryParams.set("startDate", startDate);
    queryParams.set("endDate", endDate);
  }
  if (keyword) queryParams.set("keyword", keyword);

  queryParams.set("size", size.toString());

  return useAppInfiniteQuery<MypagePostsResponseType, ApiBaseResponseType<null>, PostItem[]>(
    "auth",
    [
      "/users/me/posts",
      postType,
      postStatus,
      category,
      sortType,
      startDate,
      endDate,
      keyword,
      size,
    ],
    `/users/me/posts?${queryParams}`,
    {
      placeholderData: keepPreviousData,
      getNextPageParam: (lastPage) => lastPage.result.nextCursor ?? undefined,
      select: (data: InfiniteData<MypagePostsResponseType>) =>
        data.pages.flatMap((page) => page.result.postList),
      enabled: isAuthInitialized,
    }
  );
};
