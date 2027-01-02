import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import type { PostItem } from "../../post/types/PostItemType";

export interface MypagePostsResponseType extends ApiBaseResponseType<MypagePostsType> {}

export interface MypagePostsType {
  postList: PostItem[];
  postCount: number;
  nextCursor: number;
  hasNext: boolean;
}
