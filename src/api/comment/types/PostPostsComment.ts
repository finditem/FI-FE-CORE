import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import type { ImageList } from "./CommentItemType";

export interface PostPostsCommentResponse extends ApiBaseResponseType<CommentData> {}

export interface CommentData {
  id: number;
  content: string;
  createdAt: string;
  likeCount: number;
  canEdit: boolean;
  canDelete: boolean;
  authorResponse: AuthorResponse;
  commentImageResponseList: ImageList[];
}

interface AuthorResponse {
  userId: number;
  nickName: string;
  profileImage: string;
}
