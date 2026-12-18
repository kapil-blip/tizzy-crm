import { ModulePermission } from '../../store/slices/authSlice';
import { apiClient } from './api';
import type { ChatRealtimeConfig } from './chatApi';

export type CrmUser = {
  id: number;
  name: string;
  email: string;
  mobile?: string;
  role?: string;
  designation?: string | { id?: number; name?: string } | null;
  status?: string;
  last_login_at?: string;
  created_at?: string;
  permissions: ModulePermission[];
};

export type LoginRequest = {
  email: string;
  password: string;
  source: string;
};

export type LoginResponseData = {
  user: CrmUser;
  permissions: ModulePermission[];
  token: string;
  token_type: string;
  chat_realtime?: ChatRealtimeConfig;
};

export type ForgotPasswordRequest = {
  email: string;
};

export type ResetPasswordRequest = {
  email: string;
  token: string;
  password: string;
  password_confirmation: string;
};

export type ProfileResponse = {
  success: boolean;
  message: string;
  data: {
    profile: CrmUser;
  };
};

export const authApi = {
  login: (data: LoginRequest) =>
    apiClient.post<LoginResponseData>('/auth/login', data, false),

  forgotPassword: (data: ForgotPasswordRequest) =>
    apiClient.post<null>('/auth/forgot-password', data, false),

  resetPassword: (data: ResetPasswordRequest) =>
    apiClient.post<null>('/auth/reset-password', data, false),

  logout: () => apiClient.post<null>('/auth/logout'),

  getProfile: () => apiClient.get<ProfileResponse['data']>('/auth/profile'),
};
