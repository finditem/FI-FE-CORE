import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import type { CommentItemType } from "../../comment/types/CommentItemType";
import { NoticeCommentItemApiType } from "./GetNoticeComments";

export interface GetRepliesNoticeCommentsResponse extends ApiBaseResponseType<GetRepliesNoticeCommentsApiData> {}

export type GetRepliesNoticeCommentsApiData = {
  comments: NoticeCommentItemApiType[];
  hasNext: boolean;
  nextPage: number;
  totalCommentCount: number;
  remainingCount: number;
};

export type GetRepliesNoticeCommentsData = {
  comments: CommentItemType[];
  hasNext: boolean;
  nextPage: number;
  totalCommentCount: number;
  remainingCount: number;
};
