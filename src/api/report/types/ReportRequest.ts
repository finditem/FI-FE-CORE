import type { ReportTargetType, ReportType } from "./ReportType";

export interface ReportRequest {
  targetType: ReportTargetType;
  targetId: number;
  reason: string;
  reportType: ReportType;
}
