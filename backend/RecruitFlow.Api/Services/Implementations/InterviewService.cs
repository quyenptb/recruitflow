using Microsoft.EntityFrameworkCore;
using RecruitFlow.Api.Data;
using RecruitFlow.Api.DTOs.Interview;
using RecruitFlow.Api.DTOs.Shared;
using RecruitFlow.Api.Entities;
using RecruitFlow.Api.Enums;
using RecruitFlow.Api.Services.Interfaces;

namespace RecruitFlow.Api.Services.Implementations;

public class InterviewService : IInterviewService
{
    private readonly RecruitFlowDbContext _dbContext;

    public InterviewService(RecruitFlowDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<PagedResponse<InterviewResponse>> GetAllAsync(Guid? interviewerId, InterviewStatus? status, DateTimeOffset? from, DateTimeOffset? to, int page, int pageSize)
    {
        var query = _dbContext.Interviews
            .Include(i => i.Application).ThenInclude(a => a!.Candidate)
            .Include(i => i.Application).ThenInclude(a => a!.JobOpening)
            .Include(i => i.Interviewer)
            .AsQueryable();

        if (interviewerId.HasValue) query = query.Where(i => i.InterviewerId == interviewerId.Value);
        if (status.HasValue) query = query.Where(i => i.Status == status.Value);
        if (from.HasValue) query = query.Where(i => i.ScheduledAt >= from.Value);
        if (to.HasValue) query = query.Where(i => i.ScheduledAt <= to.Value);

        var totalCount = await query.CountAsync();
        
        var items = await query
            .OrderByDescending(i => i.ScheduledAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        var dtos = items.Select(MapToResponse);

        return new PagedResponse<InterviewResponse>(dtos, page, pageSize, totalCount, (int)Math.Ceiling(totalCount / (double)pageSize));
    }

    public async Task<InterviewResponse> ScheduleAsync(ScheduleInterviewRequest request, Guid creatorId)
    {
        if (request.ScheduledAt < DateTimeOffset.UtcNow) 
            throw new InvalidOperationException("Scheduled date must be in the future.");

        var interview = new Interview
        {
            ApplicationId = request.ApplicationId,
            InterviewerId = request.InterviewerId,
            ScheduledAt = request.ScheduledAt,
            DurationMinutes = request.DurationMinutes,
            InterviewType = request.InterviewType,
            LocationOrMeetingLink = request.LocationOrMeetingLink,
            CreatedById = creatorId
        };

        _dbContext.Interviews.Add(interview);
        await _dbContext.SaveChangesAsync();
        
        // Eager load for mapping return DTO
        await _dbContext.Entry(interview).Reference(i => i.Application).LoadAsync();
        if (interview.Application != null)
        {
            await _dbContext.Entry(interview.Application).Reference(a => a.Candidate).LoadAsync();
            await _dbContext.Entry(interview.Application).Reference(a => a.JobOpening).LoadAsync();
        }
        await _dbContext.Entry(interview).Reference(i => i.Interviewer).LoadAsync();

        return MapToResponse(interview);
    }

    public async Task SubmitFeedbackAsync(Guid interviewId, SubmitFeedbackRequest request, Guid submitterId, UserRole submitterRole)
    {
        var interview = await _dbContext.Interviews.FindAsync(interviewId) 
            ?? throw new KeyNotFoundException("Interview not found.");
            
        if (interview.InterviewerId != submitterId && submitterRole != UserRole.Admin && submitterRole != UserRole.Recruiter)
        {
            throw new UnauthorizedAccessException("Unauthorized to submit feedback for this interview.");
        }

        if (interview.Status != InterviewStatus.Scheduled && interview.Status != InterviewStatus.Completed)
        {
            throw new InvalidOperationException("Feedback can be submitted only for scheduled or completed interviews.");
        }

        if (await _dbContext.InterviewFeedbacks.AnyAsync(f => f.InterviewId == interviewId))
            throw new InvalidOperationException("Feedback already submitted for this interview.");

        var feedback = new InterviewFeedback
        {
            InterviewId = interviewId,
            SubmittedById = submitterId,
            TechnicalScore = request.TechnicalScore,
            CommunicationScore = request.CommunicationScore,
            ProblemSolvingScore = request.ProblemSolvingScore,
            CultureFitScore = request.CultureFitScore,
            OverallRecommendation = request.OverallRecommendation,
            Strengths = request.Strengths,
            Concerns = request.Concerns,
            DetailedNotes = request.DetailedNotes
        };
        
        interview.Status = InterviewStatus.Completed;
        interview.Result = request.Result;
        
        _dbContext.InterviewFeedbacks.Add(feedback);
        await _dbContext.SaveChangesAsync();
    }

    public async Task<bool> CancelAsync(Guid id, Guid userId, UserRole userRole)
    {
        var interview = await _dbContext.Interviews.FindAsync(id);
        if (interview == null) return false;

        if (interview.InterviewerId != userId && userRole != UserRole.Admin && userRole != UserRole.Recruiter)
        {
            throw new UnauthorizedAccessException("Unauthorized to cancel this interview.");
        }

        if (interview.Status != InterviewStatus.Scheduled)
        {
            throw new InvalidOperationException("Only scheduled interviews can be cancelled.");
        }

        interview.Status = InterviewStatus.Cancelled;
        await _dbContext.SaveChangesAsync();
        return true;
    }

    private static InterviewResponse MapToResponse(Interview i) =>
        new(i.Id, i.ApplicationId, i.Application?.Candidate?.FullName ?? "Unknown",
            i.Application?.JobOpening?.Title ?? "Unknown", i.InterviewerId, 
            i.Interviewer?.FullName ?? "Unknown", i.ScheduledAt, i.DurationMinutes, 
            i.InterviewType.ToString(), i.LocationOrMeetingLink, i.Status.ToString(), i.Result?.ToString());
}