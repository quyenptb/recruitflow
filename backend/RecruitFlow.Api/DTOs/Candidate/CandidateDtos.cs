using System.ComponentModel.DataAnnotations;
using RecruitFlow.Api.Enums;

namespace RecruitFlow.Api.DTOs.Candidate;

public record CreateCandidateRequest(
    [Required][MaxLength(150)] string FullName, 
    [Required][EmailAddress][MaxLength(200)] string Email, 
    [MaxLength(30)] string? Phone, 
    [MaxLength(100)] string? Location, 
    [MaxLength(150)] string? CurrentTitle, 
    [Range(0, 60)] decimal? YearsOfExperience, 
    List<string>? Skills, 
    [Url] string? CvUrl, 
    [Url] string? LinkedInUrl, 
    [Url] string? PortfolioUrl, 
    CandidateSource Source);

public record CandidateResponse(
    Guid Id,
    string FullName,
    string Email,
    string? Phone,
    string? Location,
    string? CurrentTitle,
    decimal? YearsOfExperience,
    List<string> Skills,
    string? CvUrl,
    string? LinkedInUrl,
    string? PortfolioUrl,
    string Source,
    string Status,
    Guid? OwnerRecruiterId,
    DateTimeOffset CreatedAt,
    DateTimeOffset? UpdatedAt);