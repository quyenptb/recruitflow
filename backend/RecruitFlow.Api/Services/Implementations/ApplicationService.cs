using Microsoft.EntityFrameworkCore;
using RecruitFlow.Api.Data;
using RecruitFlow.Api.DTOs.Application;
using RecruitFlow.Api.DTOs.Shared;
using RecruitFlow.Api.Entities;
using RecruitFlow.Api.Enums;
using RecruitFlow.Api.Services.Interfaces;

namespace RecruitFlow.Api.Services.Implementations;

public class ApplicationService : IApplicationService
{
    private readonly RecruitFlowDbContext _dbContext;

    public ApplicationService(RecruitFlowDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<PagedResponse<ApplicationResponse>> GetAllAsync(string? search, ApplicationStage? stage, ApplicationStatus? status, Guid? jobId, int page, int pageSize)
    {
        var query = _dbContext.Applications
            .Include(a => a.Candidate)
            .Include(a => a.JobOpening)
            .AsQueryable();

        if (jobId.HasValue) query = query.Where(a => a.JobOpeningId == jobId.Value);
        if (stage.HasValue) query = query.Where(a => a.CurrentStage == stage.Value);
        if (status.HasValue) query = query.Where(a => a.Status == status.Value);
        
        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(a => (a.Candidate != null && a.Candidate.FullName.ToLower().Contains(s)) ||
                                     (a.JobOpening != null && a.JobOpening.Title.ToLower().Contains(s)));
        }

        var totalCount = await query.CountAsync();
        
        var items = await query
            .OrderByDescending(a => a.AppliedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var dtos = items.Select(MapToResponse);

        return new PagedResponse<ApplicationResponse>(dtos, page, pageSize, totalCount, (int)Math.Ceiling(totalCount / (double)pageSize));
    }

    public async Task<ApplicationResponse> CreateAsync(CreateApplicationRequest request)
    {
        var job = await _dbContext.JobOpenings.FindAsync(request.JobOpeningId);
        if (job == null || job.Status == JobStatus.Closed) 
            throw new InvalidOperationException("Job is invalid or closed.");
            
        if (await _dbContext.Applications.AnyAsync(a => a.CandidateId == request.CandidateId && a.JobOpeningId == request.JobOpeningId))
            throw new InvalidOperationException("Application already exists for this candidate and job.");

        var app = new Application 
        { 
            CandidateId = request.CandidateId, 
            JobOpeningId = request.JobOpeningId 
        };
        
        _dbContext.Applications.Add(app);
        await _dbContext.SaveChangesAsync();
        
        await _dbContext.Entry(app).Reference(a => a.Candidate).LoadAsync();
        await _dbContext.Entry(app).Reference(a => a.JobOpening).LoadAsync();

        return MapToResponse(app);
    }

    public async Task MoveStageAsync(Guid applicationId, MoveStageRequest request)
    {
        var app = await _dbContext.Applications.FindAsync(applicationId) 
            ?? throw new KeyNotFoundException("Application not found.");
            
        if (app.Status != ApplicationStatus.Active) 
            throw new InvalidOperationException("Application is not active.");

        if (!IsValidTransition(app.CurrentStage, request.TargetStage))
            throw new InvalidOperationException($"Invalid stage transition from {app.CurrentStage} to {request.TargetStage}.");

        // Offer Rule: Ensure an interview passed or needs discussion
        if (request.TargetStage == ApplicationStage.Offer)
        {
            var hasPassingInterview = await _dbContext.Interviews
                .AnyAsync(i => i.ApplicationId == applicationId && 
                               i.Status == InterviewStatus.Completed && 
                               (i.Result == InterviewResult.Passed || i.Result == InterviewResult.NeedsDiscussion));
            if (!hasPassingInterview)
            {
                throw new InvalidOperationException("Application cannot move to Offer unless at least one completed interview has Passed or NeedsDiscussion.");
            }
        }

        app.CurrentStage = request.TargetStage;
        app.LastStageChangedAt = DateTimeOffset.UtcNow;
        app.RejectedReason = request.Reason;
        
        if (request.TargetStage == ApplicationStage.Rejected) 
        {
            app.Status = ApplicationStatus.Rejected;
        }
        else if (request.TargetStage == ApplicationStage.Hired)
        {
            app.Status = ApplicationStatus.Hired;
            var candidate = await _dbContext.Candidates.FindAsync(app.CandidateId);
            if (candidate != null)
            {
                candidate.Status = CandidateStatus.Hired;
                candidate.UpdatedAt = DateTimeOffset.UtcNow;
            }
        }

        await _dbContext.SaveChangesAsync();
    }

    private static bool IsValidTransition(ApplicationStage current, ApplicationStage target)
    {
        if (target == ApplicationStage.Rejected) return true; 
        
        return current switch
        {
            ApplicationStage.Applied => target == ApplicationStage.Screening,
            ApplicationStage.Screening => target == ApplicationStage.TechnicalInterview,
            ApplicationStage.TechnicalInterview => target == ApplicationStage.FinalInterview,
            ApplicationStage.FinalInterview => target == ApplicationStage.Offer,
            ApplicationStage.Offer => target == ApplicationStage.Hired,
            _ => false
        };
    }

    private static ApplicationResponse MapToResponse(Application a) =>
        new(a.Id, a.CandidateId, a.Candidate?.FullName ?? "Unknown", 
            a.JobOpeningId, a.JobOpening?.Title ?? "Unknown", 
            a.CurrentStage.ToString(), a.Status.ToString(), a.AppliedAt, a.RejectedReason, a.LastStageChangedAt);
}