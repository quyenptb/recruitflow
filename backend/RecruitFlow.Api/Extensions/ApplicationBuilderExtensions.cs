using RecruitFlow.Api.Middleware;

namespace RecruitFlow.Api.Extensions;

public static class ApplicationBuilderExtensions
{
    public static WebApplication ConfigureApplicationPipeline(this WebApplication app)
    {
        app.UseMiddleware<ExceptionHandlingMiddleware>();

        if (app.Environment.IsDevelopment())
        {
            app.UseSwagger();
            app.UseSwaggerUI(options =>
            {
                options.SwaggerEndpoint("/swagger/v1/swagger.json", "RecruitFlow API v1");
            });
        }

        app.UseCors("RecruitFlowCors");

        app.UseAuthentication();
        app.UseAuthorization();

        app.MapControllers();

        app.MapGet("/health", () => Results.Ok(new
        {
            status = "Healthy",
            service = "RecruitFlow API",
            timestamp = DateTimeOffset.UtcNow
        }))
        .WithName("HealthCheck");

        return app;
    }
}