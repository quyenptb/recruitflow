using RecruitFlow.Api.Enums;

namespace RecruitFlow.Api.Entities;

public class InterviewFeedback
{
    public Guid Id { get; set; } = Guid.NewGuid();
    
    public Guid InterviewId { get; set; }
    public Interview? Interview { get; set; }
    
    public Guid SubmittedById { get; set; }
    public User? SubmittedBy { get; set; }

    public int TechnicalScore { get; set; }
    public int CommunicationScore { get; set; }
    public int ProblemSolvingScore { get; set; }
    public int CultureFitScore { get; set; }
    
    public Recommendation OverallRecommendation { get; set; }
    
    public required string Strengths { get; set; }
    public string? Concerns { get; set; }
    public required string DetailedNotes { get; set; }
    
    public DateTimeOffset SubmittedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? UpdatedAt { get; set; }
}