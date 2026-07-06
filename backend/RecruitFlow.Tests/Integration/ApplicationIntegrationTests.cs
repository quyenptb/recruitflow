using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using FluentAssertions;
using RecruitFlow.Api.DTOs.Application;
using RecruitFlow.Api.DTOs.Auth;
using RecruitFlow.Api.DTOs.Candidate;
using RecruitFlow.Api.DTOs.Job;
using RecruitFlow.Api.DTOs.Shared;
using RecruitFlow.Api.Enums;
using Xunit;

namespace RecruitFlow.Tests.Integration;

public class ApplicationIntegrationTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public ApplicationIntegrationTests(CustomWebApplicationFactory factory)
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
    public async Task CreateApplication_ShouldReturn201Created_WhenValid()
    {
        // Arrange
        await AuthenticateAsync();
        
        // 1. Create Job
        var jobReq = new CreateJobRequest("App Test Job", "Eng", JobLevel.Junior, "Remote", WorkingModel.Remote, "Desc", new List<string>{"C#"}, new List<string>(), JobStatus.Open);
        var jobRes = await _client.PostAsJsonAsync("/api/jobs", jobReq);
        var job = (await jobRes.Content.ReadFromJsonAsync<ApiResponse<JobOpeningResponse>>())!.Data;

        // 2. Create Candidate
        var candReq = new CreateCandidateRequest("App Test Cand", "apptest@example.com", null, null, null, null, new List<string>(), null, null, null, CandidateSource.JobBoard);
        var candRes = await _client.PostAsJsonAsync("/api/candidates", candReq);
        var cand = (await candRes.Content.ReadFromJsonAsync<ApiResponse<CandidateResponse>>())!.Data;

        // 3. Prepare Application Request
        var request = new CreateApplicationRequest(cand.Id, job.Id);

        // Act
        var response = await _client.PostAsJsonAsync("/api/applications", request);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.Created);
        var content = await response.Content.ReadFromJsonAsync<ApiResponse<ApplicationResponse>>();
        content.Should().NotBeNull();
        content!.Data.CandidateId.Should().Be(cand.Id);
        content.Data.JobOpeningId.Should().Be(job.Id);
        content.Data.CurrentStage.Should().Be(ApplicationStage.Applied.ToString());
    }
}