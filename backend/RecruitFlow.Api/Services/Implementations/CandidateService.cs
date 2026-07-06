using Microsoft.EntityFrameworkCore;
using RecruitFlow.Api.Data;
using RecruitFlow.Api.DTOs.Candidate;
using RecruitFlow.Api.DTOs.Shared;
using RecruitFlow.Api.Entities;
using RecruitFlow.Api.Enums;
using RecruitFlow.Api.Services.Interfaces;

namespace RecruitFlow.Api.Services.Implementations;

public class CandidateService : ICandidateService
{
    private readonly RecruitFlowDbContext _dbContext;

    public CandidateService(RecruitFlowDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<PagedResponse<CandidateResponse>> GetAllAsync(string? search, CandidateStatus? status, CandidateSource? source, int page, int pageSize)
    {
        var query = _dbContext.Candidates.AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(c => c.FullName.ToLower().Contains(s) || 
                                     c.Email.ToLower().Contains(s));
        }

        if (status.HasValue) query = query.Where(c => c.Status == status.Value);
        if (source.HasValue) query = query.Where(c => c.Source == source.Value);

        var totalCount = await query.CountAsync();
        
        var items = await query
            .OrderByDescending(c => c.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var dtos = items.Select(MapToResponse);

        return new PagedResponse<CandidateResponse>(dtos, page, pageSize, totalCount, (int)Math.Ceiling(totalCount / (double)pageSize));
    }

    public async Task<CandidateResponse?> GetByIdAsync(Guid id)
    {
        var candidate = await _dbContext.Candidates.FindAsync(id);
        return candidate == null ? null : MapToResponse(candidate);
    }

    public async Task<CandidateResponse> CreateAsync(CreateCandidateRequest request, Guid recruiterId)
    {
        if (await _dbContext.Candidates.AnyAsync(c => c.Email == request.Email))
        {
            throw new InvalidOperationException("A candidate with this email already exists.");
        }

        var candidate = new Candidate
        {
            FullName = request.FullName,
            Email = request.Email,
            Phone = request.Phone,
            Location = request.Location,
            CurrentTitle = request.CurrentTitle,
            YearsOfExperience = request.YearsOfExperience,
            Skills = request.Skills ?? new List<string>(),
            CvUrl = request.CvUrl,
            LinkedInUrl = request.LinkedInUrl,
            PortfolioUrl = request.PortfolioUrl,
            Source = request.Source,
            OwnerRecruiterId = recruiterId
        };

        _dbContext.Candidates.Add(candidate);
        await _dbContext.SaveChangesAsync();

        return MapToResponse(candidate);
    }

    public async Task<bool> ArchiveAsync(Guid id)
    {
        var candidate = await _dbContext.Candidates.FindAsync(id);
        if (candidate == null) return false;

        candidate.Status = CandidateStatus.Archived;
        candidate.UpdatedAt = DateTimeOffset.UtcNow;

        var activeApps = await _dbContext.Applications
            .Where(a => a.CandidateId == id && a.Status == ApplicationStatus.Active)
            .ToListAsync();

        foreach (var app in activeApps)
        {
            app.Status = ApplicationStatus.Withdrawn;
            app.LastStageChangedAt = DateTimeOffset.UtcNow;
        }

        await _dbContext.SaveChangesAsync();
        return true;
    }

    private static CandidateResponse MapToResponse(Candidate c) =>
        new(c.Id, c.FullName, c.Email, c.Phone, c.Location, c.CurrentTitle, c.YearsOfExperience, 
            c.Skills, c.CvUrl, c.LinkedInUrl, c.PortfolioUrl, c.Source.ToString(), 
            c.Status.ToString(), c.OwnerRecruiterId, c.CreatedAt, c.UpdatedAt);
}