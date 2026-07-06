namespace RecruitFlow.Api.DTOs.SkillMatch;

public record SkillMatchResponse(
    int MatchScore,
    List<string> MatchedRequiredSkills,
    List<string> MissingRequiredSkills,
    List<string> NiceToHaveMatches,
    List<string> SuggestedInterviewQuestions);