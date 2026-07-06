using RecruitFlow.Api.DTOs.Candidate;
using RecruitFlow.Api.DTOs.Shared;
using RecruitFlow.Api.Enums;

namespace RecruitFlow.Api.Services.Interfaces;

public interface ICandidateService
{
    Task<PagedResponse<CandidateResponse>> GetAllAsync(string? search, CandidateStatus? status, CandidateSource? source, int page, int pageSize);
    Task<CandidateResponse?> GetByIdAsync(Guid id);
    Task<CandidateResponse> CreateAsync(CreateCandidateRequest request, Guid recruiterId);
    Task<bool> ArchiveAsync(Guid id);
}