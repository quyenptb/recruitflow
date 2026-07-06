using RecruitFlow.Api.DTOs.Job;
using RecruitFlow.Api.DTOs.Shared;
using RecruitFlow.Api.Enums;

namespace RecruitFlow.Api.Services.Interfaces;

public interface IJobService
{
    Task<PagedResponse<JobOpeningResponse>> GetAllAsync(string? search, JobStatus? status, JobLevel? level, int page, int pageSize);
    Task<JobOpeningResponse?> GetByIdAsync(Guid id);
    Task<JobOpeningResponse> CreateAsync(CreateJobRequest request, Guid creatorId);
}