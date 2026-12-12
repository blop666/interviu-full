import type { UserRole } from "./auth";
import type { InterviewMode, TargetLang } from "./profile";

export interface UserSettingsDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  preferredUiLang: "id" | "en";
  defaultTargetLang: TargetLang;
  defaultMode: InterviewMode;
  consent: {
    status: "pending" | "granted" | "revoked";
    version: string;
    grantedAt: string | null;
  };
}

export interface UpdateAccountRequest {
  name?: string;
  defaultTargetLang?: TargetLang;
  defaultMode?: InterviewMode;
}

export interface DeleteAccountRequest {
  confirmationText: "HAPUS";
}
