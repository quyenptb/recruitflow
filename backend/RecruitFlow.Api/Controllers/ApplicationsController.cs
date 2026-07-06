using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RecruitFlow.Api.DTOs.Application;
using RecruitFlow.Api.DTOs.Shared;
using RecruitFlow.Api.Enums;
using RecruitFlow.Api.Services.Interfaces;

namespace RecruitFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "RequireRecruiter")] // Admins and Recruiters
public class ApplicationsController : ControllerBase
{
    private readonly IApplicationService _applicationService;

    public ApplicationsController(IApplicationService applicationService)
    {
        _applicationService = applicationService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<PagedResponse<ApplicationResponse>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? search, 
        [FromQuery] ApplicationStage? stage, 
        [FromQuery] ApplicationStatus? status, 
        [FromQuery] Guid? jobId, 
        [FromQuery] int page = 1, 
        [FromQuery] int pageSize = 10)
    {
        var result = await _applicationService.GetAllAsync(search, stage, status, jobId, page, pageSize);
        return Ok(new ApiResponse<PagedResponse<ApplicationResponse>>(result));
    }

    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<ApplicationResponse>), StatusCodes.Status201Created)]
    public async Task<IActionResult> Create([FromBody] CreateApplicationRequest request)
    {
        var createdApplication = await _applicationService.CreateAsync(request);
        return StatusCode(StatusCodes.Status201Created, new ApiResponse<ApplicationResponse>(createdApplication, "Application created successfully."));
    }

    [HttpPost("{id:guid}/move-stage")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> MoveStage(Guid id, [FromBody] MoveStageRequest request)
    {
        await _applicationService.MoveStageAsync(id, request);
        return NoContent();
    }
}