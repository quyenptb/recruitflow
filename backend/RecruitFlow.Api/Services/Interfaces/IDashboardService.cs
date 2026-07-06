using RecruitFlow.Api.DTOs.Dashboard;

namespace RecruitFlow.Api.Services.Interfaces;

public interface IDashboardService
{
    Task<DashboardSummaryResponse> GetSummaryAsync();
}