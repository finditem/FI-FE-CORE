import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import { CategoryType } from "./ItemType";

export interface GetSimilarResponse extends ApiBaseResponseType<SimilarDataItem[]> {}

export interface SimilarDataItem {
  postId: number;
  title: string;
  thumbnailImageUrl: string;
  address: string;
  favoriteCount: number;
  favoriteStatus: boolean;
  viewCount: number;
  createdAt: string;
  category: CategoryType;
}
