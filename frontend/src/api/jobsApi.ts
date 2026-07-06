import { cleanParams, httpClient } from './httpClient';
import type { ApiResponse, PagedResponse } from '../types/api';
import type { CreateJobRequest, JobOpeningResponse, JobQuery } from '../types/job';

export const jobsApi = {
  async getAll(query: JobQuery = {}): Promise<PagedResponse<JobOpeningResponse>> {
    const response = await httpClient.get<ApiResponse<PagedResponse<JobOpeningResponse>>>('/Jobs', {
      params: cleanParams({ page: 1, pageSize: 10, ...query })
    });
    return response.data.data;
  },

  async getById(id: string): Promise<JobOpeningResponse> {
    const response = await httpClient.get<ApiResponse<JobOpeningResponse>>(`/Jobs/${id}`);
    return response.data.data;
  },

  async create(request: CreateJobRequest): Promise<JobOpeningResponse> {
    const response = await httpClient.post<ApiResponse<JobOpeningResponse>>('/Jobs', request);
    return response.data.data;
  }
};
