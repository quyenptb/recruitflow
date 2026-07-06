using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using RecruitFlow.Api.Data;
using RecruitFlow.Api.DTOs.Application;
using RecruitFlow.Api.Entities;
using RecruitFlow.Api.Enums;
using RecruitFlow.Api.Services.Implementations;
using Xunit;

namespace RecruitFlow.Tests.Unit;

public class ApplicationServiceTests
{
    private RecruitFlowDbContext GetInMemoryDbContext()
    {
        var options = new DbContextOptionsBuilder<RecruitFlowDbContext>()
            .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
            .Options;
        
        return new RecruitFlowDbContext(options);
    }

    [Fact]
    public async Task MoveStageAsync_ShouldSucceed_ForValidTransition()
    {
        // Arrange
        var db = GetInMemoryDbContext();
        var app = new Application { Id = Guid.NewGuid(), CurrentStage = ApplicationStage.Applied, Status = ApplicationStatus.Active };
        db.Applications.Add(app);
        await db.SaveChangesAsync();

        var service = new ApplicationService(db);
        var request = new MoveStageRequest(ApplicationStage.Screening, null);

        // Act
        await service.MoveStageAsync(app.Id, request);

        // Assert
        var updatedApp = await db.Applications.FindAsync(app.Id);
        updatedApp!.CurrentStage.Should().Be(ApplicationStage.Screening);
    }

    [Fact]
    public async Task MoveStageAsync_ShouldThrow_ForInvalidTransition()
    {
        // Arrange
        var db = GetInMemoryDbContext();
        var app = new Application { Id = Guid.NewGuid(), CurrentStage = ApplicationStage.Applied, Status = ApplicationStatus.Active };
        db.Applications.Add(app);
        await db.SaveChangesAsync();

        var service = new ApplicationService(db);
        var request = new MoveStageRequest(ApplicationStage.Offer, null); // Cannot skip straight to Offer

        // Act & Assert
        var action = async () => await service.MoveStageAsync(app.Id, request);
        await action.Should().ThrowAsync<InvalidOperationException>().WithMessage("*Invalid stage transition*");
    }

    [Fact]
    public async Task MoveStageAsync_ToOffer_ShouldThrow_IfNoPassedInterview()
    {
        // Arrange
        var db = GetInMemoryDbContext();
        var app = new Application { Id = Guid.NewGuid(), CurrentStage = ApplicationStage.FinalInterview, Status = ApplicationStatus.Active };
        db.Applications.Add(app);
        await db.SaveChangesAsync();

        var service = new ApplicationService(db);
        var request = new MoveStageRequest(ApplicationStage.Offer, null); 

        // Act & Assert
        var action = async () => await service.MoveStageAsync(app.Id, request);
        await action.Should().ThrowAsync<InvalidOperationException>().WithMessage("*cannot move to Offer unless at least one completed interview has Passed*");
    }
}