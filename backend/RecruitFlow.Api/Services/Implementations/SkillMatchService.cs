using RecruitFlow.Api.Data;
using RecruitFlow.Api.DTOs.SkillMatch;
using RecruitFlow.Api.Services.Interfaces;

namespace RecruitFlow.Api.Services.Implementations;

public class SkillMatchService : ISkillMatchService
{
    private readonly RecruitFlowDbContext _dbContext;

    // Dictionary mappings for normalized rule-based skill comparison
    private static readonly Dictionary<string, List<string>> SkillAliases = new(StringComparer.OrdinalIgnoreCase)
    {
        { "dotnet", [".net", "dotnet", ".net core", "asp.net core", "c#"] },
        { "javascript", ["javascript", "js", "ecmascript"] },
        { "typescript", ["typescript", "ts"] },
        { "react", ["react", "reactjs", "react.js"] },
        { "sql", ["sql", "postgresql", "postgres", "sql server", "mssql"] },
        { "ci/cd", ["ci/cd", "github actions", "azure devops", "pipeline"] }
    };

    public SkillMatchService(RecruitFlowDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<SkillMatchResponse> RunMatchAsync(Guid candidateId, Guid jobId)
    {
        var candidate = await _dbContext.Candidates.FindAsync(candidateId) 
            ?? throw new KeyNotFoundException("Candidate not found.");
            
        var job = await _dbContext.JobOpenings.FindAsync(jobId) 
            ?? throw new KeyNotFoundException("Job Opening not found.");

        var candidateSkills = candidate.Skills ?? [];
        var requiredSkills = job.RequiredSkills ?? [];
        var niceSkills = job.NiceToHaveSkills ?? [];

        var matchedReq = requiredSkills.Where(req => candidateSkills.Any(cand => AreSkillsEquivalent(req, cand))).ToList();
        var missingReq = requiredSkills.Where(req => !candidateSkills.Any(cand => AreSkillsEquivalent(req, cand))).ToList();
        var matchedNice = niceSkills.Where(nice => candidateSkills.Any(cand => AreSkillsEquivalent(nice, cand))).ToList();

        var ratio = requiredSkills.Any() ? (double)matchedReq.Count / requiredSkills.Count : 1.0;
        var bonus = Math.Min(matchedNice.Count * 5, 15);
        var score = (int)Math.Round(ratio * 85 + bonus);

        var questions = missingReq.Select(m => $"Can you explain your experience, if any, with {m}?").ToList();

        return new SkillMatchResponse(score, matchedReq, missingReq, matchedNice, questions);
    }

    private static bool AreSkillsEquivalent(string skillA, string skillB)
    {
        if (string.IsNullOrWhiteSpace(skillA) || string.IsNullOrWhiteSpace(skillB)) return false;

        var sA = skillA.Trim();
        var sB = skillB.Trim();

        if (string.Equals(sA, sB, StringComparison.OrdinalIgnoreCase)) return true;

        foreach (var aliasGroup in SkillAliases.Values)
        {
            if (aliasGroup.Contains(sA, StringComparer.OrdinalIgnoreCase) && 
                aliasGroup.Contains(sB, StringComparer.OrdinalIgnoreCase))
            {
                return true;
            }
        }
        return false;
    }
}