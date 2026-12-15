import type { InquiryTargetType } from "./InquiryType";

interface PostInquiryData {
  title: string;
  content: string;
  inquiryType: InquiryTargetType;
  email: string;
}

export interface PostInquiryRequest {
  inquiry: PostInquiryData;
  images?: File[];
}
