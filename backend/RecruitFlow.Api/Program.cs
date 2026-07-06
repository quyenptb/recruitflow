using RecruitFlow.Api.Data;
using RecruitFlow.Api.Extensions;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCoreServices(builder.Configuration);

var app = builder.Build();

// Apply migrations and seed demo data only for real local/runtime environments.
// Integration tests use InMemory DB and seed their own data in CustomWebApplicationFactory.
if (!app.Environment.IsEnvironment("Testing"))
{
    await SeedData.InitializeAsync(app.Services);
}

app.ConfigureApplicationPipeline();

app.Run();

public partial class Program { }