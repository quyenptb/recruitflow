using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RecruitFlow.Api.DTOs.Job;
using RecruitFlow.Api.DTOs.Shared;
using RecruitFlow.Api.Enums;
using RecruitFlow.Api.Services.Interfaces;

namespace RecruitFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "RequireInterviewer")] // Viewable by everyone
public class JobsController : ControllerBase
{
    private readonly IJobService _jobService;

    public JobsController(IJobService jobService)
    {
        _jobService = jobService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<PagedResponse<JobOpeningResponse>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? search, 
        [FromQuery] JobStatus? status, 
        [FromQuery] JobLevel? level, 
        [FromQuery] int page = 1, 
        [FromQuery] int pageSize = 10)
    {
        var result = await _jobService.GetAllAsync(search, status, level, page, pageSize);
        return Ok(new ApiResponse<PagedResponse<JobOpeningResponse>>(result));
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<JobOpeningResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(GenericResponse), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(Guid id)
    {
        var job = await _jobService.GetByIdAsync(id);
        if (job == null) return NotFound(new GenericResponse("Job Opening not found."));
        
        return Ok(new ApiResponse<JobOpeningResponse>(job));
    }

    [HttpPost]
    [Authorize(Policy = "RequireRecruiter")] // Only Admin/Recruiter can create
    [ProducesResponseType(typeof(ApiResponse<JobOpeningResponse>), StatusCodes.Status201Created)]
    public async Task<IActionResult> Create([FromBody] CreateJobRequest request)
    {
        var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var createdJob = await _jobService.CreateAsync(request, currentUserId);
        
        return CreatedAtAction(nameof(GetById), new { id = createdJob.Id }, new ApiResponse<JobOpeningResponse>(createdJob, "Job Opening created successfully."));
    }
}