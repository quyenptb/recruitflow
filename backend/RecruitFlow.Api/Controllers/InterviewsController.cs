using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RecruitFlow.Api.DTOs.Interview;
using RecruitFlow.Api.DTOs.Shared;
using RecruitFlow.Api.Enums;
using RecruitFlow.Api.Services.Interfaces;

namespace RecruitFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "RequireInterviewer")] // Viewable by all authenticated users
public class InterviewsController : ControllerBase
{
    private readonly IInterviewService _interviewService;

    public InterviewsController(IInterviewService interviewService)
    {
        _interviewService = interviewService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<PagedResponse<InterviewResponse>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll(
        [FromQuery] Guid? interviewerId, 
        [FromQuery] InterviewStatus? status, 
        [FromQuery] DateTimeOffset? from, 
        [FromQuery] DateTimeOffset? to, 
        [FromQuery] int page = 1, 
        [FromQuery] int pageSize = 10)
    {
        var currentRole = Enum.Parse<UserRole>(User.FindFirstValue(ClaimTypes.Role)!);
        var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        // Force Interviewers to only see their own assigned interviews
        if (currentRole == UserRole.Interviewer)
        {
            interviewerId = currentUserId;
        }

        var result = await _interviewService.GetAllAsync(interviewerId, status, from, to, page, pageSize);
        return Ok(new ApiResponse<PagedResponse<InterviewResponse>>(result));
    }

    [HttpPost]
    [Authorize(Policy = "RequireRecruiter")] // Only Admin/Recruiter can schedule
    [ProducesResponseType(typeof(ApiResponse<InterviewResponse>), StatusCodes.Status201Created)]
    public async Task<IActionResult> Schedule([FromBody] ScheduleInterviewRequest request)
    {
        var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var createdInterview = await _interviewService.ScheduleAsync(request, currentUserId);
        
        return StatusCode(StatusCodes.Status201Created, new ApiResponse<InterviewResponse>(createdInterview, "Interview scheduled successfully."));
    }

    [HttpPost("{id:guid}/feedback")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> SubmitFeedback(Guid id, [FromBody] SubmitFeedbackRequest request)
    {
        var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var currentRole = Enum.Parse<UserRole>(User.FindFirstValue(ClaimTypes.Role)!);
        
        await _interviewService.SubmitFeedbackAsync(id, request, currentUserId, currentRole);
        return NoContent();
    }

    [HttpPost("{id:guid}/cancel")]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(GenericResponse), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Cancel(Guid id)
    {
        var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var currentRole = Enum.Parse<UserRole>(User.FindFirstValue(ClaimTypes.Role)!);

        var success = await _interviewService.CancelAsync(id, currentUserId, currentRole);
        if (!success) return NotFound(new GenericResponse("Interview not found."));

        return Ok(new ApiResponse<object>(new { id, status = InterviewStatus.Cancelled.ToString() }, "Interview cancelled successfully."));
    }
}