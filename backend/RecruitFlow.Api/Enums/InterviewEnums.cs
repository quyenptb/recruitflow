namespace RecruitFlow.Api.Enums;

public enum InterviewType
{
    HRScreening,
    Technical,
    Final,
    CultureFit
}

public enum InterviewStatus
{
    Scheduled,
    Completed,
    Cancelled,
    NoShow
}

public enum InterviewResult
{
    Passed,
    Failed,
    NeedsDiscussion
}

public enum Recommendation
{
    StrongHire,
    Hire,
    LeanHire,
    LeanNoHire,
    NoHire
}