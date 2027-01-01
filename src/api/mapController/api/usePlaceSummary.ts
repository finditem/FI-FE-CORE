"use client";

import useAppQuery from "../../_base/query/useAppQuery";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import { PlaceSummary } from "../types/SearchLocationPlacesType";

/**
 * 장소 한 곳의 상세 정보를 조회한다.
 *
 * @param placeId - 장소 번호. `null`이면 조회하지 않는다.
 *
 * @example
 * ```ts
 * const { data } = usePlaceSummary(placeId);
 * ```
 */
export const usePlaceSummary = (placeId: number | null) => {
  return useAppQuery<ApiBaseResponseType<PlaceSummary>>(
    "public",
    ["place-summary", placeId],
    `/main/places/${placeId}/summary`,
    { enabled: placeId !== null }
  );
};
