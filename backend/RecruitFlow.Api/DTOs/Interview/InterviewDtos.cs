using System.ComponentModel.DataAnnotations;
using RecruitFlow.Api.Enums;

namespace RecruitFlow.Api.DTOs.Interview;

public record ScheduleInterviewRequest(
    [Required] Guid ApplicationId, 
    [Required] Guid InterviewerId, 
    [Required] DateTimeOffset ScheduledAt, 
    [Range(15, 180)] int DurationMinutes, 
    InterviewType InterviewType, 
    [MaxLength(500)] string? LocationOrMeetingLink);

public record SubmitFeedbackRequest(
    [Range(1,5)] int TechnicalScore, 
    [Range(1,5)] int CommunicationScore, 
    [Range(1,5)] int ProblemSolvingScore, 
    [Range(1,5)] int CultureFitScore, 
    Recommendation OverallRecommendation, 
    [Required][MaxLength(2000)] string Strengths, 
    [MaxLength(2000)] string? Concerns, 
    [Required][MaxLength(5000)] string DetailedNotes, 
    InterviewResult Result);

public record InterviewResponse(
    Guid Id,
    Guid ApplicationId,
    string CandidateName,
    string JobTitle,
    Guid InterviewerId,
    string InterviewerName,
    DateTimeOffset ScheduledAt,
    int DurationMinutes,
    string InterviewType,
    string? LocationOrMeetingLink,
    string Status,
    string? Result);