using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using FluentAssertions;
using RecruitFlow.Api.DTOs.Auth;
using RecruitFlow.Api.DTOs.Job;
using RecruitFlow.Api.DTOs.Shared;
using RecruitFlow.Api.Enums;
using Xunit;

namespace RecruitFlow.Tests.Integration;

public class JobIntegrationTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public JobIntegrationTests(CustomWebApplicationFactory factory)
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
    public async Task CreateJob_ShouldReturn201Created_WithValidData()
    {
        // Arrange
        await AuthenticateAsync();
        var request = new CreateJobRequest(
            "Integration Developer", 
            "Engineering", 
            JobLevel.Midlevel, 
            "Remote", 
            WorkingModel.Remote, 
            "Integration test job description.", 
            new List<string> { "C#", "SQL" }, 
            new List<string>(), 
            JobStatus.Open);

        // Act
        var response = await _client.PostAsJsonAsync("/api/jobs", request);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.Created);
        
        var content = await response.Content.ReadFromJsonAsync<ApiResponse<JobOpeningResponse>>();
        content.Should().NotBeNull();
        content!.Data.Title.Should().Be("Integration Developer");
    }
}