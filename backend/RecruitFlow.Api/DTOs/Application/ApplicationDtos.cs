using System.ComponentModel.DataAnnotations;
using RecruitFlow.Api.Enums;

namespace RecruitFlow.Api.DTOs.Application;

public record CreateApplicationRequest(
    [Required] Guid CandidateId, 
    [Required] Guid JobOpeningId);

public record MoveStageRequest(
    [Required] ApplicationStage TargetStage, 
    string? Reason);

public record ApplicationResponse(
    Guid Id,
    Guid CandidateId,
    string CandidateName,
    Guid JobOpeningId,
    string JobTitle,
    string CurrentStage,
    string Status,
    DateTimeOffset AppliedAt,
    string? RejectedReason,
    DateTimeOffset LastStageChangedAt);