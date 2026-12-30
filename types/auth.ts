import type { UserRole } from "@/lib/db/schema";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  consentGranted: boolean;
};

export type AuthUserResponse = {
  user: AuthUser;
};

export type RegisterRequest = {
  name: string;
  email: string;
  password: string;
  consentAccepted: boolean;
  consentVersion: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type DemoLoginRequest = {
  password: string;
};

export type ConsentRequest = {
  version: string;
  accepted: boolean;
};

export type ConsentResponse = {
  consentGranted: boolean;
  version: string;
  grantedAt: string;
};

export type LogoutResponse = {
  loggedOut: boolean;
};
