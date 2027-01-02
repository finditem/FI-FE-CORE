"use client";

import useAppQuery from "../../_base/query/useAppQuery";
import { GetMarkerResponse } from "../types/GetMarkerType";
import { NearbyPostFilter } from "../types/NearbyPostType";

/**
 * 장소 주변의 게시글 마커를 조회한다.
 *
 * @param placeId - 장소 번호. `null`이면 조회하지 않는다.
 * @param filter - 게시글 종류와 분류. 값이 없는 항목은 서버에 보내지 않는다.
 *
 * @example
 * ```ts
 * const { data: markerData } = useNearbyPostMarkers(placeId, { postType: "LOST" });
 * ```
 */
export const useNearbyPostMarkers = (
  placeId: number | null,
  { postType, category }: NearbyPostFilter
) => {
  const params = new URLSearchParams();
  if (postType) params.set("postType", postType);
  if (category) params.set("category", category);
  const queryString = params.toString();

  return useAppQuery<GetMarkerResponse>(
    "public",
    ["nearby-post-markers", placeId, postType ?? "", category ?? ""],
    `/main/places/${placeId}/nearby-post-markers${queryString ? `?${queryString}` : ""}`,
    { enabled: placeId !== null }
  );
};
