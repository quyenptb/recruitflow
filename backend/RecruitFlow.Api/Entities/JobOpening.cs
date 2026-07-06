using System.ComponentModel.DataAnnotations;
using RecruitFlow.Api.Enums;

namespace RecruitFlow.Api.Entities;

public class JobOpening
{
    public Guid Id { get; set; } = Guid.NewGuid();
    
    [MaxLength(150)]
    public required string Title { get; set; }
    
    [MaxLength(100)]
    public string? Department { get; set; }
    
    public JobLevel Level { get; set; }
    
    [MaxLength(100)]
    public required string Location { get; set; }
    
    public WorkingModel WorkingModel { get; set; }
    
    public required string Description { get; set; }

    public List<string> RequiredSkills { get; set; } = new();
    public List<string> NiceToHaveSkills { get; set; } = new();
    
    public JobStatus Status { get; set; } = JobStatus.Draft;
    
    public Guid CreatedById { get; set; }
    public User? CreatedBy { get; set; }
    
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? UpdatedAt { get; set; }
    public DateTimeOffset? ClosedAt { get; set; }
}