import type { ApiBaseResponseType } from "../../_base/types/ApiBaseResponseType";
import type { ReportStatus, ReportTargetType, ReportType } from "./ReportType";

export interface GetReportsResponseType extends ApiBaseResponseType<MypageReportType> {}

export interface MypageReportType {
  content: ReportItemType[];
  nextCursor: number;
  hasNext: boolean;
}

export interface ReportItemType {
  nickname: string;
  reportId: number;
  targetType: ReportTargetType;
  targetId: number;
  targetTitle: string;
  reportType: ReportType;
  reason: string;
  status: ReportStatus;
  createdAt: string;
  resolvedAt: string;
}
