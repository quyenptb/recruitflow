using System.ComponentModel.DataAnnotations;
using RecruitFlow.Api.Enums;

namespace RecruitFlow.Api.Entities;

public class Interview
{
    public Guid Id { get; set; } = Guid.NewGuid();
    
    public Guid ApplicationId { get; set; }
    public Application? Application { get; set; }
    
    public Guid InterviewerId { get; set; }
    public User? Interviewer { get; set; }
    
    public DateTimeOffset ScheduledAt { get; set; }
    public int DurationMinutes { get; set; }
    
    public InterviewType InterviewType { get; set; }

    [MaxLength(500)]
    public string? LocationOrMeetingLink { get; set; }
    
    public InterviewStatus Status { get; set; } = InterviewStatus.Scheduled;
    public InterviewResult? Result { get; set; }
    
    public Guid CreatedById { get; set; }
    
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? UpdatedAt { get; set; }
}