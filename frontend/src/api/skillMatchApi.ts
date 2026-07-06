import { httpClient } from './httpClient';
import type { ApiResponse } from '../types/api';
import type { SkillMatchResponse } from '../types/skillMatch';

export const skillMatchApi = {
  async run(candidateId: string, jobId: string): Promise<SkillMatchResponse> {
    const response = await httpClient.get<ApiResponse<SkillMatchResponse>>('/skill-match', {
      params: { candidateId, jobId }
    });
    return response.data.data;
  }
};
