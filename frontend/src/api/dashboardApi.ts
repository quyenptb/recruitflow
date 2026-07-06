import { httpClient } from './httpClient';
import type { ApiResponse } from '../types/api';
import type { DashboardSummaryResponse } from '../types/dashboard';

export const dashboardApi = {
  async getSummary(): Promise<DashboardSummaryResponse> {
    const response = await httpClient.get<ApiResponse<DashboardSummaryResponse>>('/Dashboard/summary');
    return response.data.data;
  }
};
