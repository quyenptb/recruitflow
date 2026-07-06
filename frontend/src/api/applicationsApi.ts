import { cleanParams, httpClient } from './httpClient';
import type { ApiResponse, PagedResponse } from '../types/api';
import type { ApplicationQuery, ApplicationResponse, CreateApplicationRequest, MoveStageRequest } from '../types/application';

export const applicationsApi = {
  async getAll(query: ApplicationQuery = {}): Promise<PagedResponse<ApplicationResponse>> {
    const response = await httpClient.get<ApiResponse<PagedResponse<ApplicationResponse>>>('/Applications', {
      params: cleanParams({ page: 1, pageSize: 10, ...query })
    });
    return response.data.data;
  },

  async create(request: CreateApplicationRequest): Promise<ApplicationResponse> {
    const response = await httpClient.post<ApiResponse<ApplicationResponse>>('/Applications', request);
    return response.data.data;
  },

  async moveStage(id: string, request: MoveStageRequest): Promise<void> {
    await httpClient.post(`/Applications/${id}/move-stage`, request);
  }
};
