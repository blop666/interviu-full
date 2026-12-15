export type SettingsRole = "LEARNER" | "DEMO_JUDGE" | "ADMIN";
export type PreferredUiLang = "id" | "en";
export type SettingsTargetLang = "en-US" | "de-DE" | "ja-JP";
export type SettingsSessionMode = "simulation" | "practice";
export type ConsentStatusValue = "pending" | "granted" | "revoked";

export type UserSettingsDTO = {
  id: string;
  name: string;
  email: string;
  role: SettingsRole;
  preferredUiLang: PreferredUiLang;
  defaultTargetLang: SettingsTargetLang;
  defaultMode: SettingsSessionMode;
  consent: {
    status: ConsentStatusValue;
    version: string;
    grantedAt: string | null;
  };
};

export type UpdateAccountRequest = {
  name?: string;
  defaultTargetLang?: SettingsTargetLang;
  defaultMode?: SettingsSessionMode;
  preferredUiLang?: PreferredUiLang;
};

export type DeleteAccountRequest = {
  confirmationText: "HAPUS";
};

export type ConsentRevokeResponse = {
  status: "revoked";
};

export type AccountDeleteResponse = {
  deleted: boolean;
};
