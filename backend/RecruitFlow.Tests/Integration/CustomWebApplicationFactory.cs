using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using RecruitFlow.Api.Data;
using RecruitFlow.Api.Entities;
using RecruitFlow.Api.Enums;

namespace RecruitFlow.Tests.Integration;

public class CustomWebApplicationFactory : WebApplicationFactory<Program>
{
    private readonly string _databaseName = $"RecruitFlowIntegrationTests_{Guid.NewGuid()}";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");

        builder.ConfigureServices(services =>
        {
            var dbContextDescriptors = services
                .Where(descriptor =>
                    descriptor.ServiceType == typeof(DbContextOptions<RecruitFlowDbContext>) ||
                    descriptor.ServiceType == typeof(DbContextOptions))
                .ToList();

            foreach (var descriptor in dbContextDescriptors)
            {
                services.Remove(descriptor);
            }

            services.AddDbContext<RecruitFlowDbContext>(options =>
            {
                options.UseInMemoryDatabase(_databaseName);
            });

            using var serviceProvider = services.BuildServiceProvider();
            using var scope = serviceProvider.CreateScope();

            var dbContext = scope.ServiceProvider.GetRequiredService<RecruitFlowDbContext>();
            var passwordHasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher<User>>();

            dbContext.Database.EnsureDeleted();
            dbContext.Database.EnsureCreated();

            SeedTestData(dbContext, passwordHasher);
        });
    }

    private static void SeedTestData(
        RecruitFlowDbContext dbContext,
        IPasswordHasher<User> passwordHasher)
    {
        var admin = CreateUser(
            fullName: "Test Admin",
            email: "test_admin@local.com",
            role: UserRole.Admin,
            plainPassword: "Test@12345",
            passwordHasher: passwordHasher);

        var recruiter = CreateUser(
            fullName: "Test Recruiter",
            email: "test_recruiter@local.com",
            role: UserRole.Recruiter,
            plainPassword: "Test@12345",
            passwordHasher: passwordHasher);

        var interviewer = CreateUser(
            fullName: "Test Interviewer",
            email: "test_interviewer@local.com",
            role: UserRole.Interviewer,
            plainPassword: "Test@12345",
            passwordHasher: passwordHasher);

        dbContext.Users.AddRange(admin, recruiter, interviewer);
        dbContext.SaveChanges();
    }

    private static User CreateUser(
        string fullName,
        string email,
        UserRole role,
        string plainPassword,
        IPasswordHasher<User> passwordHasher)
    {
        var user = new User
        {
            Id = Guid.NewGuid(),
            FullName = fullName,
            Email = email,
            Role = role,
            PasswordHash = string.Empty,
            IsActive = true,
            CreatedAt = DateTimeOffset.UtcNow
        };

        user.PasswordHash = passwordHasher.HashPassword(user, plainPassword);

        return user;
    }
}