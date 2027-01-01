import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import type { AuthorResponse, ImageList } from "../../comment/types/CommentItemType";

export type PostNoticeCommentResponseData = {
  id: number;
  content: string;
  deleted: boolean;
  depth: number;
  createdAt: string;
  authorResponse: AuthorResponse;
  childCommentCount: number;
  imageList: ImageList[];
  likeCount: number;
  canEdit: boolean;
  canDelete: boolean;
  like: boolean;
};

export interface PostNoticeCommentResponse extends ApiBaseResponseType<PostNoticeCommentResponseData> {}
