import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import type { CategoryType, ItemStatus, PostType } from "../../post/types/ItemType";

export interface GetMarkerData {
  postId: number;
  latitude: number;
  longitude: number;
  category: CategoryType;
  postType: PostType;
  postStatus: ItemStatus;
}

export interface GetMarkerResponse extends ApiBaseResponseType<GetMarkerData[]> {}
