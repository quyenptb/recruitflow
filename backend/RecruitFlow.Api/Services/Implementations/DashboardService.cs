using Microsoft.EntityFrameworkCore;
using RecruitFlow.Api.Data;
using RecruitFlow.Api.DTOs.Dashboard;
using RecruitFlow.Api.Enums;
using RecruitFlow.Api.Services.Interfaces;

namespace RecruitFlow.Api.Services.Implementations;

public class DashboardService : IDashboardService
{
    private readonly RecruitFlowDbContext _dbContext;

    public DashboardService(RecruitFlowDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<DashboardSummaryResponse> GetSummaryAsync()
    {
        var startOfWeek = DateTimeOffset.UtcNow;
        var endOfWeek = startOfWeek.AddDays(7);

        var openJobs = await _dbContext.JobOpenings.CountAsync(j => j.Status == JobStatus.Open);
        var activeCandidates = await _dbContext.Candidates.CountAsync(c => c.Status != CandidateStatus.Archived);
        var activeApplications = await _dbContext.Applications.CountAsync(a => a.Status == ApplicationStatus.Active);
        var interviewsThisWeek = await _dbContext.Interviews.CountAsync(i => i.ScheduledAt >= startOfWeek && i.ScheduledAt <= endOfWeek);

        var applicationsByStage = await _dbContext.Applications
            .GroupBy(a => a.CurrentStage)
            .Select(g => new StageCountDto(g.Key.ToString(), g.Count()))
            .ToListAsync();

        var recentCandidates = await _dbContext.Candidates
            .OrderByDescending(c => c.CreatedAt)
            .Take(5)
            .Select(c => new { c.Id, c.FullName, c.CurrentTitle, c.Status }) // Anonymous object to reduce payload size
            .Cast<object>()
            .ToListAsync();

        var upcomingInterviews = await _dbContext.Interviews
            .Include(i => i.Application).ThenInclude(a => a!.Candidate)
            .Include(i => i.Application).ThenInclude(a => a!.JobOpening)
            .Include(i => i.Interviewer)
            .Where(i => i.ScheduledAt >= DateTimeOffset.UtcNow && i.Status == InterviewStatus.Scheduled)
            .OrderBy(i => i.ScheduledAt)
            .Take(5)
            .Select(i => new UpcomingInterviewDto(
                i.Id, 
                i.Application!.Candidate!.FullName, 
                i.Application.JobOpening!.Title, 
                i.Interviewer!.FullName, 
                i.ScheduledAt, 
                i.DurationMinutes, 
                i.InterviewType.ToString(), 
                i.Status.ToString()))
            .ToListAsync();

        return new DashboardSummaryResponse(
            openJobs, activeCandidates, activeApplications, interviewsThisWeek, 
            applicationsByStage, recentCandidates, upcomingInterviews);
    }
}