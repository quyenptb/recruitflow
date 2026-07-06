export type SkillMatchResponse = {
  matchScore: number;
  matchedRequiredSkills: string[];
  missingRequiredSkills: string[];
  niceToHaveMatches: string[];
  suggestedInterviewQuestions: string[];
};
