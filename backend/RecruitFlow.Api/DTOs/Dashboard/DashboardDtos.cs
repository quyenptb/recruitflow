namespace RecruitFlow.Api.DTOs.Dashboard;

public record StageCountDto(string Stage, int Count);

public record UpcomingInterviewDto(
    Guid Id,
    string? CandidateName,
    string? JobTitle,
    string? InterviewerName,
    DateTimeOffset ScheduledAt,
    int DurationMinutes,
    string InterviewType,
    string Status);

public record DashboardSummaryResponse(
    int OpenJobs,
    int ActiveCandidates,
    int ActiveApplications,
    int InterviewsThisWeek,
    List<StageCountDto> ApplicationsByStage,
    List<object> RecentCandidates,
    List<UpcomingInterviewDto> UpcomingInterviews);