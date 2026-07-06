using RecruitFlow.Api.DTOs.Application;
using RecruitFlow.Api.DTOs.Shared;
using RecruitFlow.Api.Enums;

namespace RecruitFlow.Api.Services.Interfaces;

public interface IApplicationService
{
    Task<PagedResponse<ApplicationResponse>> GetAllAsync(string? search, ApplicationStage? stage, ApplicationStatus? status, Guid? jobId, int page, int pageSize);
    Task<ApplicationResponse> CreateAsync(CreateApplicationRequest request);
    Task MoveStageAsync(Guid applicationId, MoveStageRequest request);
}