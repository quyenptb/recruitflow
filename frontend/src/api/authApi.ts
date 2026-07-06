import { httpClient } from './httpClient';
import type { ApiResponse } from '../types/api';
import type { AuthResponse, LoginRequest, MeResponse } from '../types/auth';

export const authApi = {
  async login(request: LoginRequest): Promise<AuthResponse> {
    const response = await httpClient.post<ApiResponse<AuthResponse>>('/Auth/login', request);
    return response.data.data;
  },

  async me(): Promise<MeResponse> {
    const response = await httpClient.get<ApiResponse<MeResponse>>('/Auth/me');
    return response.data.data;
  }
};
