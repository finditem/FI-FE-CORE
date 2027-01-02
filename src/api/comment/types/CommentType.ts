import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import { QueryKey } from "@tanstack/react-query";

export interface PostCommentLikeResponse extends ApiBaseResponseType<FavoriteResult> {}

export interface FavoriteResult {
  postId: number;
  favorite: boolean;
}

export interface ToggleCommentLikeVariables {
  commentId: number;
  queryKey: QueryKey;
}
