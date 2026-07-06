using System.ComponentModel.DataAnnotations;
using RecruitFlow.Api.Enums;

namespace RecruitFlow.Api.DTOs.Job;

public record CreateJobRequest(
    [Required][MaxLength(150)] string Title, 
    [MaxLength(100)] string? Department, 
    JobLevel Level, 
    [Required][MaxLength(100)] string Location, 
    WorkingModel WorkingModel, 
    [Required][MaxLength(5000)] string Description, 
    List<string>? RequiredSkills, 
    List<string>? NiceToHaveSkills, 
    JobStatus Status);

public record JobOpeningResponse(
    Guid Id,
    string Title,
    string? Department,
    string Level,
    string Location,
    string WorkingModel,
    string Description,
    List<string> RequiredSkills,
    List<string> NiceToHaveSkills,
    string Status,
    Guid CreatedById,
    DateTimeOffset CreatedAt,
    DateTimeOffset? ClosedAt);