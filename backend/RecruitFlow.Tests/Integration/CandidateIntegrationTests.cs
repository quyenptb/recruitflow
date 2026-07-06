using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using FluentAssertions;
using RecruitFlow.Api.DTOs.Auth;
using RecruitFlow.Api.DTOs.Candidate;
using RecruitFlow.Api.DTOs.Shared;
using RecruitFlow.Api.Enums;
using Xunit;

namespace RecruitFlow.Tests.Integration;

public class CandidateIntegrationTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public CandidateIntegrationTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
    }

    private async Task AuthenticateAsync()
    {
        var loginReq = new LoginRequest("test_admin@local.com", "Test@12345");
        var loginRes = await _client.PostAsJsonAsync("/api/auth/login", loginReq);
        var content = await loginRes.Content.ReadFromJsonAsync<ApiResponse<AuthResponse>>();
        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", content!.Data.Token);
    }

    [Fact]
    public async Task CreateCandidate_ShouldReturn201Created_WithValidData()
    {
        // Arrange
        await AuthenticateAsync();
        var request = new CreateCandidateRequest(
            "Integration Candidate", 
            "integration@example.com", 
            "123456789", 
            "Remote", 
            "Developer", 
            2, 
            new List<string> { "C#" }, 
            null, null, null, 
            CandidateSource.LinkedIn);

        // Act
        var response = await _client.PostAsJsonAsync("/api/candidates", request);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.Created);
        
        var content = await response.Content.ReadFromJsonAsync<ApiResponse<CandidateResponse>>();
        content.Should().NotBeNull();
        content!.Data.FullName.Should().Be("Integration Candidate");
        content.Data.Id.Should().NotBeEmpty();
    }
}