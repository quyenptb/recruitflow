using Microsoft.EntityFrameworkCore;
using RecruitFlow.Api.Entities;

namespace RecruitFlow.Api.Data;

public class RecruitFlowDbContext : DbContext
{
    public RecruitFlowDbContext(DbContextOptions<RecruitFlowDbContext> options) 
        : base(options) 
    { 
    }

    // DbSets map to tables in PostgreSQL
    public DbSet<User> Users => Set<User>();
    public DbSet<Candidate> Candidates => Set<Candidate>();
    public DbSet<JobOpening> JobOpenings => Set<JobOpening>();
    public DbSet<Application> Applications => Set<Application>();
    public DbSet<Interview> Interviews => Set<Interview>();
    public DbSet<InterviewFeedback> InterviewFeedbacks => Set<InterviewFeedback>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        // Ensure a candidate cannot apply to the same job twice
        modelBuilder.Entity<Application>()
            .HasIndex(a => new { a.CandidateId, a.JobOpeningId })
            .IsUnique();

        // Ensure only one feedback per interview
        modelBuilder.Entity<InterviewFeedback>()
            .HasIndex(f => f.InterviewId)
            .IsUnique();

        // Candidate email must be unique
        modelBuilder.Entity<Candidate>()
            .HasIndex(c => c.Email)
            .IsUnique();

        // User email must be unique
        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();
    }
}