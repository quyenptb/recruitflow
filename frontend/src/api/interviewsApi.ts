import { cleanParams, httpClient } from './httpClient';
import type { ApiResponse, PagedResponse } from '../types/api';
import type { InterviewQuery, InterviewResponse, ScheduleInterviewRequest, SubmitFeedbackRequest } from '../types/interview';

export const interviewsApi = {
  async getAll(query: InterviewQuery = {}): Promise<PagedResponse<InterviewResponse>> {
    const response = await httpClient.get<ApiResponse<PagedResponse<InterviewResponse>>>('/Interviews', {
      params: cleanParams({ page: 1, pageSize: 10, ...query })
    });
    return response.data.data;
  },

  async schedule(request: ScheduleInterviewRequest): Promise<InterviewResponse> {
    const response = await httpClient.post<ApiResponse<InterviewResponse>>('/Interviews', request);
    return response.data.data;
  },

  async submitFeedback(id: string, request: SubmitFeedbackRequest): Promise<void> {
    await httpClient.post(`/Interviews/${id}/feedback`, request);
  },

  async cancel(id: string): Promise<void> {
    await httpClient.post(`/Interviews/${id}/cancel`);
  }
};
