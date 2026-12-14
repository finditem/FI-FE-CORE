import useAppQuery from "../../_base/query/useAppQuery";
import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import { GetByIdInquiryResponseType } from "../types/GetByIdInquiryResponseType";

export const useGetUserInquiryById = ({ inquiryId }: { inquiryId: number }) => {
  return useAppQuery<GetByIdInquiryResponseType, ApiBaseResponseType<null>>(
    "auth",
    ["/inquiries/id", inquiryId],
    `/inquiries/${inquiryId}`
  );
};
