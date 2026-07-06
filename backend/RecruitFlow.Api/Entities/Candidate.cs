using System.ComponentModel.DataAnnotations;
using RecruitFlow.Api.Enums;

namespace RecruitFlow.Api.Entities;

public class Candidate
{
    public Guid Id { get; set; } = Guid.NewGuid();
    
    [MaxLength(150)]
    public required string FullName { get; set; }
    
    [MaxLength(200)]
    public required string Email { get; set; }
    
    [MaxLength(30)]
    public string? Phone { get; set; }
    
    [MaxLength(100)]
    public string? Location { get; set; }
    
    [MaxLength(150)]
    public string? CurrentTitle { get; set; }
    
    public decimal? YearsOfExperience { get; set; }

    // PostgreSQL provider in EF Core 8 maps List<string> directly to text[] arrays
    public List<string> Skills { get; set; } = new();
    
    public string? CvUrl { get; set; }
    public string? LinkedInUrl { get; set; }
    public string? PortfolioUrl { get; set; }
    
    public CandidateSource Source { get; set; }
    public CandidateStatus Status { get; set; } = CandidateStatus.New;
    
    public Guid? OwnerRecruiterId { get; set; }
    public User? OwnerRecruiter { get; set; }
    
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? UpdatedAt { get; set; }
}