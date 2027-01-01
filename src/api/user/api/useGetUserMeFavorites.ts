import type { MypagePostsResponseType } from "../types/MypagePostsResponseType";
import useAppInfiniteQuery from "../../_base/query/useAppInfiniteQuery";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import type { CategoryType, PostType } from "../../post/types/ItemType";
import type { PostItem, SortFilterValue } from "../../post/types/PostItemType";
import { useAuthStore } from "../../../store/useAuthStore/useAuthStore";
import { InfiniteData, keepPreviousData } from "@tanstack/react-query";

interface useGetUserMeFavoritesProps {
  address?: string;
  postType?: PostType;
  category?: CategoryType;
  sortType?: SortFilterValue;
  keyword?: string;
  size?: number;
}

/**
 * 내가 즐겨찾기한 게시글을 이어서 조회한다.
 *
 * @remarks
 * - `sortType`은 쿼리 키에만 쓰이고 서버로 보내지 않는다.
 *
 * @param params - 지역, 게시글 종류, 검색어 등 조회 조건
 *
 * @example
 * ```ts
 * const { data: posts, fetchNextPage } = useGetUserMeFavorites({ postType: "LOST" });
 * ```
 */
export const useGetUserMeFavorites = ({
  address,
  postType,
  category,
  sortType = "LATEST",
  keyword,
  size = 10,
}: useGetUserMeFavoritesProps) => {
  const isAuthInitialized = useAuthStore((state) => state.isAuthInitialized);

  const queryParams = new URLSearchParams();
  queryParams.set("address", address ?? "");

  if (postType) queryParams.set("postType", postType);
  if (category) queryParams.set("category", category);
  if (keyword) queryParams.set("keyword", keyword);

  queryParams.set("size", size.toString());

  return useAppInfiniteQuery<MypagePostsResponseType, ApiBaseResponseType<null>, PostItem[]>(
    "auth",
    ["/users/me/favorites", address, postType, category, sortType, keyword, size],
    `/users/me/favorites?${queryParams}`,
    {
      placeholderData: keepPreviousData,
      getNextPageParam: (lastPage) => lastPage.result.nextCursor ?? undefined,
      select: (data: InfiniteData<MypagePostsResponseType>) =>
        data.pages.flatMap((page) => page.result.postList),
      enabled: isAuthInitialized,
    }
  );
};
