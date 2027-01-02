import { CategoryType, PostType } from "./ItemType";
import type { Radius } from "../../../utils/getMapZoomByRadius/mapRadius";
import { PostDetailData } from "./PostDetailType";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";

export interface PostPostsWriteRequestBody {
  request: PostWriteRequest;
  images: File[];
}

export interface PostPostsWriteResponse extends ApiBaseResponseType<PostDetailData> {}

export interface PostWriteRequest {
  latitude: number;
  date: string;
  longitude: number;
  radius: Radius;
  address: string;
  title: string;
  content: string;
  postType: PostType;
  category: CategoryType;
}
