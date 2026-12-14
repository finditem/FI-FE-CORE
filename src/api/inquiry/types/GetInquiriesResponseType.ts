import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import type { InquiryStatus, InquiryTargetType } from "./InquiryType";

export interface GetInquiriesResponseType extends ApiBaseResponseType<MypageInquiryType> {}

export interface MypageInquiryType {
  content: InquiryItemType[];
  nextCursor: number;
  hasNext: boolean;
}

export interface InquiryItemType {
  nickname: string;
  inquiryId: number;
  title: string;
  content: string;
  inquiryType: InquiryTargetType;
  status: InquiryStatus;
  createdAt: string;
}
