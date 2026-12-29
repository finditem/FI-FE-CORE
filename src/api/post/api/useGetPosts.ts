"use client";

import { useState, useEffect } from "react";
import { InfiniteData, keepPreviousData } from "@tanstack/react-query";
import useAppInfiniteQuery from "../../_base/query/useAppInfiniteQuery";
import { useAuthStore } from "../../../store/useAuthStore/useAuthStore";
import { ItemStatus, PostType } from "../types/ItemType";
import { PostItem, PostSearchResponse, SortFilterValue } from "../types/PostItemType";

interface UseGetPostsParams {
  address?: string;
  size?: number;
  postType?: PostType;
  postStatus?: ItemStatus | "";
  category?: string;
  sortType?: SortFilterValue;
}

export const useGetPosts = ({
  address,
  size = 10,
  postType,
  postStatus = "",
  category,
  sortType = "LATEST",
}: UseGetPostsParams) => {
  const params = new URLSearchParams();
  params.set("address", address ?? "");
  params.set("size", String(size));
  params.set("postStatus", postStatus);
  params.set("sortType", sortType);

  if (postType) params.set("postType", postType);
  if (category) params.set("category", category);

  const isAuthInitialized = useAuthStore((state) => state.isAuthInitialized);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return useAppInfiniteQuery<PostSearchResponse, unknown, PostItem[]>(
    "public",
    ["posts", address, postType, postStatus, category, sortType, size],
    `/posts/search?${params.toString()}`,
    {
      placeholderData: keepPreviousData,
      getNextPageParam: (lastPage) => lastPage.result.nextCursor ?? undefined,
      select: (data: InfiniteData<PostSearchResponse>) =>
        data.pages.flatMap((page) => page.result.postList),
      throwOnError: true,
      enabled: isMounted && isAuthInitialized,
    }
  );
};
