using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RecruitFlow.Api.DTOs.Candidate;
using RecruitFlow.Api.DTOs.Shared;
using RecruitFlow.Api.Enums;
using RecruitFlow.Api.Services.Interfaces;

namespace RecruitFlow.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "RequireRecruiter")] // Admins and Recruiters
public class CandidatesController : ControllerBase
{
    private readonly ICandidateService _candidateService;

    public CandidatesController(ICandidateService candidateService)
    {
        _candidateService = candidateService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<PagedResponse<CandidateResponse>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? search, 
        [FromQuery] CandidateStatus? status, 
        [FromQuery] CandidateSource? source, 
        [FromQuery] int page = 1, 
        [FromQuery] int pageSize = 10)
    {
        var result = await _candidateService.GetAllAsync(search, status, source, page, pageSize);
        return Ok(new ApiResponse<PagedResponse<CandidateResponse>>(result));
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<CandidateResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(GenericResponse), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(Guid id)
    {
        var candidate = await _candidateService.GetByIdAsync(id);
        if (candidate == null) return NotFound(new GenericResponse("Candidate not found."));
        
        return Ok(new ApiResponse<CandidateResponse>(candidate));
    }

    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<CandidateResponse>), StatusCodes.Status201Created)]
    public async Task<IActionResult> Create([FromBody] CreateCandidateRequest request)
    {
        var currentUserId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var createdCandidate = await _candidateService.CreateAsync(request, currentUserId);
        
        return CreatedAtAction(nameof(GetById), new { id = createdCandidate.Id }, new ApiResponse<CandidateResponse>(createdCandidate, "Candidate created successfully."));
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(typeof(ApiResponse<object>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(GenericResponse), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Archive(Guid id)
    {
        var success = await _candidateService.ArchiveAsync(id);
        if (!success) return NotFound(new GenericResponse("Candidate not found."));

        return Ok(new ApiResponse<object>(new { id, status = CandidateStatus.Archived.ToString() }, "Candidate archived successfully."));
    }
}