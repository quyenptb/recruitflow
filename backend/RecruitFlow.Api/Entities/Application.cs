using RecruitFlow.Api.Enums;

namespace RecruitFlow.Api.Entities;

public class Application
{
    public Guid Id { get; set; } = Guid.NewGuid();
    
    public Guid CandidateId { get; set; }
    public Candidate? Candidate { get; set; }
    
    public Guid JobOpeningId { get; set; }
    public JobOpening? JobOpening { get; set; }

    public ApplicationStage CurrentStage { get; set; } = ApplicationStage.Applied;
    public ApplicationStatus Status { get; set; } = ApplicationStatus.Active;
    
    public DateTimeOffset AppliedAt { get; set; } = DateTimeOffset.UtcNow;
    
    public string? RejectedReason { get; set; }
    public DateTimeOffset LastStageChangedAt { get; set; } = DateTimeOffset.UtcNow;
    
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? UpdatedAt { get; set; }
}