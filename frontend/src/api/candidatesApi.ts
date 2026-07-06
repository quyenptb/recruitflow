import { cleanParams, httpClient } from './httpClient';
import type { ApiResponse, PagedResponse } from '../types/api';
import type { CandidateQuery, CandidateResponse, CreateCandidateRequest } from '../types/candidate';

export const candidatesApi = {
  async getAll(query: CandidateQuery = {}): Promise<PagedResponse<CandidateResponse>> {
    const response = await httpClient.get<ApiResponse<PagedResponse<CandidateResponse>>>('/Candidates', {
      params: cleanParams({ page: 1, pageSize: 10, ...query })
    });
    return response.data.data;
  },

  async getById(id: string): Promise<CandidateResponse> {
    const response = await httpClient.get<ApiResponse<CandidateResponse>>(`/Candidates/${id}`);
    return response.data.data;
  },

  async create(request: CreateCandidateRequest): Promise<CandidateResponse> {
    const response = await httpClient.post<ApiResponse<CandidateResponse>>('/Candidates', request);
    return response.data.data;
  },

  async archive(id: string): Promise<void> {
    await httpClient.delete(`/Candidates/${id}`);
  }
};
