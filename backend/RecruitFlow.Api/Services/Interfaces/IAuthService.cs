using RecruitFlow.Api.DTOs.Auth;

namespace RecruitFlow.Api.Services.Interfaces;

public interface IAuthService
{
    Task<AuthResponse?> LoginAsync(LoginRequest request);
}