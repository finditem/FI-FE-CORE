import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";

export interface PostFavoritesWriteResponse extends ApiBaseResponseType<PostFavoriteResult> {}

export interface PostFavoritesWriteRequestBody {
  postId: number;
}

export interface PostFavoriteResult {
  postId: number;
  favorite: boolean;
}
