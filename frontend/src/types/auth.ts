export type UserRole = 'Admin' | 'Recruiter' | 'Interviewer';

export type CurrentUser = {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type AuthResponse = {
  token: string;
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
};

export type MeResponse = {
  id: string;
  email: string;
  name: string;
  role: UserRole;
};
