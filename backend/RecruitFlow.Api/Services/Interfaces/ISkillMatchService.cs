using RecruitFlow.Api.DTOs.SkillMatch;

namespace RecruitFlow.Api.Services.Interfaces;

public interface ISkillMatchService
{
    Task<SkillMatchResponse> RunMatchAsync(Guid candidateId, Guid jobId);
}