using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using RecruitFlow.Api.Data;
using RecruitFlow.Api.Entities;
using RecruitFlow.Api.Enums;
using RecruitFlow.Api.Services.Implementations;
using Xunit;

namespace RecruitFlow.Tests.Unit;

public class SkillMatchServiceTests
{
    private RecruitFlowDbContext GetInMemoryDbContext()
    {
        var options = new DbContextOptionsBuilder<RecruitFlowDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString()) // Unique DB for each test
            .Options;
        
        return new RecruitFlowDbContext(options);
    }

    [Fact]
    public async Task RunMatchAsync_ShouldReturnHighScore_WhenCandidateHasExactAndAliasSkills()
    {
        // Arrange
        var db = GetInMemoryDbContext();
        var candidate = new Candidate { Id = Guid.NewGuid(), FullName = "Test", Email = "test@test.com", Skills = ["ReactJS", "C#", "SQL Server"] };
        var job = new JobOpening { Id = Guid.NewGuid(), Title = "Test Job", Location = "Remote", Description = "Test", RequiredSkills = ["React", ".NET", "SQL"] };
        
        db.Candidates.Add(candidate);
        db.JobOpenings.Add(job);
        await db.SaveChangesAsync();

        var service = new SkillMatchService(db);

        // Act
        var result = await service.RunMatchAsync(candidate.Id, job.Id);

        // Assert
        result.MatchScore.Should().Be(85); // 100% of required (85 points) + 0 bonus
        result.MatchedRequiredSkills.Should().HaveCount(3);
        result.MissingRequiredSkills.Should().BeEmpty();
    }

    [Fact]
    public async Task RunMatchAsync_ShouldReturnLowerScore_WhenCandidateIsMissingSkills()
    {
        // Arrange
        var db = GetInMemoryDbContext();
        var candidate = new Candidate { Id = Guid.NewGuid(), FullName = "Test", Email = "test@test.com", Skills = ["JavaScript"] };
        var job = new JobOpening { Id = Guid.NewGuid(), Title = "Test Job", Location = "Remote", Description = "Test", RequiredSkills = ["JavaScript", "TypeScript", "React"] };
        
        db.Candidates.Add(candidate);
        db.JobOpenings.Add(job);
        await db.SaveChangesAsync();

        var service = new SkillMatchService(db);

        // Act
        var result = await service.RunMatchAsync(candidate.Id, job.Id);

        // Assert
        // 1 out of 3 required matched. (1/3) * 85 = 28.33 => round to 28
        result.MatchScore.Should().Be(28); 
        result.MatchedRequiredSkills.Should().ContainSingle().Which.Should().Be("JavaScript");
        result.MissingRequiredSkills.Should().HaveCount(2);
        result.SuggestedInterviewQuestions.Should().HaveCount(2);
    }
}