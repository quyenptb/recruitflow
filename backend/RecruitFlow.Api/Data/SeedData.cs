using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using RecruitFlow.Api.Entities;
using RecruitFlow.Api.Enums;

namespace RecruitFlow.Api.Data;

public static class SeedData
{
    public static async Task InitializeAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<RecruitFlowDbContext>();
        var passwordHasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher<User>>();

        // Ensure database is created and migrations are applied
        await context.Database.MigrateAsync();

        if (await context.Users.AnyAsync())
        {
            return; // Data was already seeded
        }

        var admin = new User { Id = Guid.NewGuid(), FullName = "Admin User", Email = "admin@recruitflow.local", Role = UserRole.Admin, PasswordHash = "" };
        admin.PasswordHash = passwordHasher.HashPassword(admin, "Admin@12345");
        
        var recruiter = new User { Id = Guid.NewGuid(), FullName = "Rachel Recruiter", Email = "recruiter@recruitflow.local", Role = UserRole.Recruiter, PasswordHash = "" };
        recruiter.PasswordHash = passwordHasher.HashPassword(recruiter, "Recruiter@12345");
        
        var interviewer = new User { Id = Guid.NewGuid(), FullName = "Ian Interviewer", Email = "interviewer@recruitflow.local", Role = UserRole.Interviewer, PasswordHash = "" };
        interviewer.PasswordHash = passwordHasher.HashPassword(interviewer, "Interviewer@12345");

        context.Users.AddRange(admin, recruiter, interviewer);

        var jobs = new List<JobOpening>
        {
            new() { Id = Guid.NewGuid(), Title = "Associate Fullstack Software Engineer", Level = JobLevel.Junior, Location = "Remote", WorkingModel = WorkingModel.Remote, Description = "Looking for C# / React dev.", RequiredSkills = ["C#", "React", "SQL"], Status = JobStatus.Open, CreatedById = admin.Id },
            new() { Id = Guid.NewGuid(), Title = "Senior .NET Developer", Level = JobLevel.Senior, Location = "Onsite", WorkingModel = WorkingModel.Onsite, Description = "Core backend architectural role.", RequiredSkills = ["C#", "ASP.NET Core", "PostgreSQL"], NiceToHaveSkills = ["Docker"], Status = JobStatus.Open, CreatedById = recruiter.Id },
            new() { Id = Guid.NewGuid(), Title = "Frontend Developer - React", Level = JobLevel.Midlevel, Location = "Hybrid", WorkingModel = WorkingModel.Hybrid, Description = "Atlassian layout UI development.", RequiredSkills = ["React", "TypeScript", "HTML"], Status = JobStatus.Open, CreatedById = recruiter.Id },
            new() { Id = Guid.NewGuid(), Title = "Implementation Support Specialist", Level = JobLevel.Fresher, Location = "Remote", WorkingModel = WorkingModel.Remote, Description = "Assisting clients with integration.", RequiredSkills = ["SQL", "Git"], Status = JobStatus.Open, CreatedById = admin.Id },
            new() { Id = Guid.NewGuid(), Title = "Technical Business Analyst", Level = JobLevel.Lead, Location = "Hybrid", WorkingModel = WorkingModel.Hybrid, Description = "Defining technical features.", RequiredSkills = ["Agile", "UML"], Status = JobStatus.Closed, ClosedAt = DateTimeOffset.UtcNow.AddDays(-2), CreatedById = admin.Id }
        };
        context.JobOpenings.AddRange(jobs);

        var candidates = new List<Candidate>
        {
            new() { Id = Guid.NewGuid(), FullName = "John Doe", Email = "john@example.com", Skills = ["C#", "React", "SQL"], Source = CandidateSource.LinkedIn, OwnerRecruiterId = recruiter.Id, Status = CandidateStatus.Active },
            new() { Id = Guid.NewGuid(), FullName = "Jane Smith", Email = "jane@example.com", Skills = ["Java", "React"], Source = CandidateSource.Referral, OwnerRecruiterId = recruiter.Id, Status = CandidateStatus.New },
            new() { Id = Guid.NewGuid(), FullName = "Alan Turing", Email = "alan@example.com", Skills = ["C#", "ASP.NET Core", "PostgreSQL"], Source = CandidateSource.JobBoard, OwnerRecruiterId = recruiter.Id, Status = CandidateStatus.Active },
            new() { Id = Guid.NewGuid(), FullName = "Grace Hopper", Email = "grace@example.com", Skills = ["React", "TypeScript"], Source = CandidateSource.CareerPage, OwnerRecruiterId = recruiter.Id, Status = CandidateStatus.Active },
            new() { Id = Guid.NewGuid(), FullName = "Ada Lovelace", Email = "ada@example.com", Skills = ["Agile", "UML"], Source = CandidateSource.Agency, OwnerRecruiterId = recruiter.Id, Status = CandidateStatus.Active },
            new() { Id = Guid.NewGuid(), FullName = "Steve Wozniak", Email = "steve@example.com", Skills = ["SQL", "Git"], Source = CandidateSource.LinkedIn, OwnerRecruiterId = recruiter.Id, Status = CandidateStatus.Active },
            new() { Id = Guid.NewGuid(), FullName = "Tim Berners-Lee", Email = "tim@example.com", Skills = ["React", "TypeScript", "HTML"], Source = CandidateSource.Other, OwnerRecruiterId = recruiter.Id, Status = CandidateStatus.Active },
            new() { Id = Guid.NewGuid(), FullName = "Linus Torvalds", Email = "linus@example.com", Skills = ["C#", "Docker"], Source = CandidateSource.LinkedIn, OwnerRecruiterId = recruiter.Id, Status = CandidateStatus.Active },
            new() { Id = Guid.NewGuid(), FullName = "Guido van Rossum", Email = "guido@example.com", Skills = ["Python"], Source = CandidateSource.Referral, OwnerRecruiterId = recruiter.Id, Status = CandidateStatus.Active },
            new() { Id = Guid.NewGuid(), FullName = "Bjarne Stroustrup", Email = "bjarne@example.com", Skills = ["C++"], Source = CandidateSource.LinkedIn, OwnerRecruiterId = recruiter.Id, Status = CandidateStatus.Active },
            new() { Id = Guid.NewGuid(), FullName = "James Gosling", Email = "james@example.com", Skills = ["Java"], Source = CandidateSource.JobBoard, OwnerRecruiterId = recruiter.Id, Status = CandidateStatus.Active },
            new() { Id = Guid.NewGuid(), FullName = "Dennis Ritchie", Email = "dennis@example.com", Skills = ["C"], Source = CandidateSource.LinkedIn, OwnerRecruiterId = recruiter.Id, Status = CandidateStatus.Active }
        };
        context.Candidates.AddRange(candidates);
        await context.SaveChangesAsync();

        var apps = new List<Application>
        {
            new() { Id = Guid.NewGuid(), CandidateId = candidates[0].Id, JobOpeningId = jobs[0].Id, CurrentStage = ApplicationStage.TechnicalInterview },
            new() { Id = Guid.NewGuid(), CandidateId = candidates[2].Id, JobOpeningId = jobs[1].Id, CurrentStage = ApplicationStage.Screening },
            new() { Id = Guid.NewGuid(), CandidateId = candidates[3].Id, JobOpeningId = jobs[2].Id, CurrentStage = ApplicationStage.FinalInterview },
            new() { Id = Guid.NewGuid(), CandidateId = candidates[4].Id, JobOpeningId = jobs[4].Id, CurrentStage = ApplicationStage.Rejected, Status = ApplicationStatus.Rejected },
            new() { Id = Guid.NewGuid(), CandidateId = candidates[5].Id, JobOpeningId = jobs[3].Id, CurrentStage = ApplicationStage.Applied },
            new() { Id = Guid.NewGuid(), CandidateId = candidates[6].Id, JobOpeningId = jobs[2].Id, CurrentStage = ApplicationStage.Screening },
            new() { Id = Guid.NewGuid(), CandidateId = candidates[7].Id, JobOpeningId = jobs[1].Id, CurrentStage = ApplicationStage.Offer },
            new() { Id = Guid.NewGuid(), CandidateId = candidates[8].Id, JobOpeningId = jobs[0].Id, CurrentStage = ApplicationStage.Applied },
            new() { Id = Guid.NewGuid(), CandidateId = candidates[9].Id, JobOpeningId = jobs[1].Id, CurrentStage = ApplicationStage.Applied },
            new() { Id = Guid.NewGuid(), CandidateId = candidates[10].Id, JobOpeningId = jobs[1].Id, CurrentStage = ApplicationStage.Applied }
        };
        context.Applications.AddRange(apps);
        await context.SaveChangesAsync();

        var interviews = new List<Interview>
        {
            new() { Id = Guid.NewGuid(), ApplicationId = apps[0].Id, InterviewerId = interviewer.Id, ScheduledAt = DateTimeOffset.UtcNow.AddDays(2), DurationMinutes = 60, InterviewType = InterviewType.Technical, LocationOrMeetingLink = "https://zoom.us/j/1", CreatedById = recruiter.Id, Status = InterviewStatus.Completed, Result = InterviewResult.Passed },
            new() { Id = Guid.NewGuid(), ApplicationId = apps[1].Id, InterviewerId = interviewer.Id, ScheduledAt = DateTimeOffset.UtcNow.AddDays(3), DurationMinutes = 30, InterviewType = InterviewType.HRScreening, LocationOrMeetingLink = "https://zoom.us/j/2", CreatedById = recruiter.Id, Status = InterviewStatus.Completed, Result = InterviewResult.Passed },
            new() { Id = Guid.NewGuid(), ApplicationId = apps[2].Id, InterviewerId = interviewer.Id, ScheduledAt = DateTimeOffset.UtcNow.AddDays(4), DurationMinutes = 45, InterviewType = InterviewType.Final, LocationOrMeetingLink = "https://zoom.us/j/3", CreatedById = recruiter.Id, Status = InterviewStatus.Completed, Result = InterviewResult.NeedsDiscussion },
            new() { Id = Guid.NewGuid(), ApplicationId = apps[5].Id, InterviewerId = interviewer.Id, ScheduledAt = DateTimeOffset.UtcNow.AddDays(5), DurationMinutes = 30, InterviewType = InterviewType.HRScreening, LocationOrMeetingLink = "https://zoom.us/j/4", CreatedById = recruiter.Id },
            new() { Id = Guid.NewGuid(), ApplicationId = apps[6].Id, InterviewerId = interviewer.Id, ScheduledAt = DateTimeOffset.UtcNow.AddDays(1), DurationMinutes = 60, InterviewType = InterviewType.Technical, LocationOrMeetingLink = "https://zoom.us/j/5", CreatedById = recruiter.Id }
        };
        context.Interviews.AddRange(interviews);
        await context.SaveChangesAsync();

        var feedbacks = new List<InterviewFeedback>
        {
            new() { Id = Guid.NewGuid(), InterviewId = interviews[0].Id, SubmittedById = interviewer.Id, TechnicalScore = 5, CommunicationScore = 4, ProblemSolvingScore = 5, CultureFitScore = 4, OverallRecommendation = Recommendation.StrongHire, Strengths = "Deep understanding of .NET generics.", Concerns = "None.", DetailedNotes = "Great performance." },
            new() { Id = Guid.NewGuid(), InterviewId = interviews[1].Id, SubmittedById = interviewer.Id, TechnicalScore = 3, CommunicationScore = 5, ProblemSolvingScore = 4, CultureFitScore = 5, OverallRecommendation = Recommendation.Hire, Strengths = "Strong communication.", Concerns = "Needs slightly more SQL practice.", DetailedNotes = "Great cultural fit." },
            new() { Id = Guid.NewGuid(), InterviewId = interviews[2].Id, SubmittedById = interviewer.Id, TechnicalScore = 4, CommunicationScore = 3, ProblemSolvingScore = 3, CultureFitScore = 3, OverallRecommendation = Recommendation.LeanHire, Strengths = "Solid logic.", Concerns = "Struggled with system scale.", DetailedNotes = "Warrants another follow-up." }
        };

        context.InterviewFeedbacks.AddRange(feedbacks);
        await context.SaveChangesAsync();
    }
}