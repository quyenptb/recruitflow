using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RecruitFlow.Api.DTOs.Shared;
using RecruitFlow.Api.DTOs.SkillMatch;
using RecruitFlow.Api.Services.Interfaces;

namespace RecruitFlow.Api.Controllers;

[ApiController]
[Route("api/skill-match")]
[Authorize(Policy = "RequireInterviewer")]
public class SkillMatchController : ControllerBase
{
    private readonly ISkillMatchService _skillMatchService;

    public SkillMatchController(ISkillMatchService skillMatchService)
    {
        _skillMatchService = skillMatchService;
    }

    [HttpGet]
    [ProducesResponseType(typeof(ApiResponse<SkillMatchResponse>), StatusCodes.Status200OK)]
    public async Task<IActionResult> RunMatch([FromQuery] Guid candidateId, [FromQuery] Guid jobId)
    {
        var result = await _skillMatchService.RunMatchAsync(candidateId, jobId);
        return Ok(new ApiResponse<SkillMatchResponse>(result));
    }
}