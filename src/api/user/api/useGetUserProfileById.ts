import { InfiniteData, keepPreviousData } from "@tanstack/react-query";
import useAppInfiniteQuery from "../../_base/query/useAppInfiniteQuery";
import type {
  GetUserProfileDataResponse,
  UserProfileInfiniteSelectedData,
  UserProfileItem,
} from "../types/UserProfileIdDataType";
import type { UserUpperTabType } from "../types/UserDataType";

/**
 * 사용자의 공개 프로필과 탭별 목록을 이어서 조회한다. 로그인하지 않아도 조회한다.
 *
 * @param userId - 조회할 사용자 번호. 없으면 조회하지 않는다.
 * @param type - 조회할 탭. `list`의 항목 타입이 탭에 따라 달라진다.
 * @param size - 한 페이지 크기 (default: 10)
 *
 * @example
 * ```ts
 * const { data } = useGetUserProfileById(userId, "POSTS");
 *
 * const { profile, list } = data ?? {};
 * ```
 */
export const useGetUserProfileById = (
  userId: string | undefined,
  type: UserUpperTabType,
  size = 10
) => {
  const params = new URLSearchParams();
  params.set("type", type);
  params.set("size", String(size));

  return useAppInfiniteQuery<GetUserProfileDataResponse, unknown, UserProfileInfiniteSelectedData>(
    "public",
    ["user-data", userId, type, size],
    `/users/${userId}/page?${params.toString()}`,
    {
      placeholderData: keepPreviousData,
      enabled: !!userId,

      getNextPageParam: (lastPage) =>
        lastPage.result.hasNext ? lastPage.result.nextCursor : undefined,

      select: (data: InfiniteData<GetUserProfileDataResponse>) => {
        const first = data.pages[0]?.result;

        const list = data.pages.flatMap((page): UserProfileItem[] => {
          const r = page.result;

          if (type === "POSTS") return r.posts;
          if (type === "FAVORITES") return r.favorites;
          if (type === "REVIEWS") return r.reviews;
          return r.comments;
        });

        return {
          profile: {
            userId: first?.userId ?? undefined,
            nickname: first?.nickname ?? "",
            profileImg: first?.profileImg ?? "",
          },
          list,
        };
      },
    }
  );
};
