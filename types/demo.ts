import type { TargetLang } from "./profile";
import type { ReportDTO } from "./report";
import type { SessionPlanDTO } from "./plan";

export interface SampleSessionDTO {
  isStaticSample: true;
  targetLang: TargetLang;
  profile: {
    headline: string;
    summary: string;
    skills: string[];
  };
  jobPosting: {
    roleTitle: string;
    companyName: string;
    requirements: string[];
  };
  plan: SessionPlanDTO;
  report: ReportDTO;
}

export interface DemoResetResponse {
  reset: boolean;
  seededSessionsCount: number;
}
