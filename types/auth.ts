export type UserRole = "LEARNER" | "DEMO_JUDGE" | "ADMIN";

export interface AuthUserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  consentGranted: boolean;
}

export interface AuthUserResponse {
  user: AuthUserDTO;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  consentAccepted: boolean;
  consentVersion: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ConsentRequest {
  version: string;
  accepted: boolean;
}
