import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import type { CommentItemType } from "./CommentItemType";

export interface GetPostsCommentsResponse extends ApiBaseResponseType<GetPostsCommentsData> {}

export type GetPostsCommentsData = {
  comments: CommentItemType[];
  hasNext: boolean;
  nextPage: number;
  totalCommentCount: number;
  remainingCount: number;
};
