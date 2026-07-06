using RecruitFlow.Api.DTOs.Interview;
using RecruitFlow.Api.DTOs.Shared;
using RecruitFlow.Api.Enums;

namespace RecruitFlow.Api.Services.Interfaces;

public interface IInterviewService
{
    Task<PagedResponse<InterviewResponse>> GetAllAsync(Guid? interviewerId, InterviewStatus? status, DateTimeOffset? from, DateTimeOffset? to, int page, int pageSize);
    Task<InterviewResponse> ScheduleAsync(ScheduleInterviewRequest request, Guid creatorId);
    Task SubmitFeedbackAsync(Guid interviewId, SubmitFeedbackRequest request, Guid submitterId, UserRole submitterRole);
    Task<bool> CancelAsync(Guid id, Guid userId, UserRole userRole);
}