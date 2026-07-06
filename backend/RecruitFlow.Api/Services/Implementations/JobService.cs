using Microsoft.EntityFrameworkCore;
using RecruitFlow.Api.Data;
using RecruitFlow.Api.DTOs.Job;
using RecruitFlow.Api.DTOs.Shared;
using RecruitFlow.Api.Entities;
using RecruitFlow.Api.Enums;
using RecruitFlow.Api.Services.Interfaces;

namespace RecruitFlow.Api.Services.Implementations;

public class JobService : IJobService
{
    private readonly RecruitFlowDbContext _dbContext;

    public JobService(RecruitFlowDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<PagedResponse<JobOpeningResponse>> GetAllAsync(string? search, JobStatus? status, JobLevel? level, int page, int pageSize)
    {
        var query = _dbContext.JobOpenings.AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(j => j.Title.ToLower().Contains(s) || 
                                     (j.Department != null && j.Department.ToLower().Contains(s)));
        }

        if (status.HasValue) query = query.Where(j => j.Status == status.Value);
        if (level.HasValue) query = query.Where(j => j.Level == level.Value);

        var totalCount = await query.CountAsync();
        
        var items = await query
            .OrderByDescending(j => j.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var dtos = items.Select(MapToResponse);

        return new PagedResponse<JobOpeningResponse>(dtos, page, pageSize, totalCount, (int)Math.Ceiling(totalCount / (double)pageSize));
    }

    public async Task<JobOpeningResponse?> GetByIdAsync(Guid id)
    {
        var job = await _dbContext.JobOpenings.FindAsync(id);
        return job == null ? null : MapToResponse(job);
    }

    public async Task<JobOpeningResponse> CreateAsync(CreateJobRequest request, Guid creatorId)
    {
        if (request.Status == JobStatus.Open && (request.RequiredSkills == null || request.RequiredSkills.Count == 0))
        {
            throw new InvalidOperationException("Required skills cannot be empty for an Open job.");
        }

        var job = new JobOpening
        {
            Title = request.Title,
            Department = request.Department,
            Level = request.Level,
            Location = request.Location,
            WorkingModel = request.WorkingModel,
            Description = request.Description,
            RequiredSkills = request.RequiredSkills ?? new List<string>(),
            NiceToHaveSkills = request.NiceToHaveSkills ?? new List<string>(),
            Status = request.Status,
            CreatedById = creatorId
        };

        _dbContext.JobOpenings.Add(job);
        await _dbContext.SaveChangesAsync();

        return MapToResponse(job);
    }

    private static JobOpeningResponse MapToResponse(JobOpening j) =>
        new(j.Id, j.Title, j.Department, j.Level.ToString(), j.Location, j.WorkingModel.ToString(), 
            j.Description, j.RequiredSkills, j.NiceToHaveSkills, j.Status.ToString(), 
            j.CreatedById, j.CreatedAt, j.ClosedAt);
}