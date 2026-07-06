using System.Net;
using System.Text.Json;
using RecruitFlow.Api.DTOs.Shared;

namespace RecruitFlow.Api.Middleware;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;
    private readonly IWebHostEnvironment _environment;

    public ExceptionHandlingMiddleware(
        RequestDelegate next,
        ILogger<ExceptionHandlingMiddleware> logger,
        IWebHostEnvironment environment)
    {
        _next = next;
        _logger = logger;
        _environment = environment;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            if (context.Response.HasStarted)
            {
                throw;
            }

            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var statusCode = exception switch
        {
            KeyNotFoundException => HttpStatusCode.NotFound,
            UnauthorizedAccessException => HttpStatusCode.Forbidden,
            InvalidOperationException => HttpStatusCode.BadRequest,
            ArgumentException => HttpStatusCode.BadRequest,
            _ => HttpStatusCode.InternalServerError
        };

        if (statusCode == HttpStatusCode.InternalServerError)
        {
            _logger.LogError(exception, "Unhandled server error.");
        }
        else
        {
            _logger.LogWarning(exception, "Handled request error.");
        }

        context.Response.StatusCode = (int)statusCode;
        context.Response.ContentType = "application/json";

        object response = _environment.IsDevelopment()
            ? new
            {
                message = exception.Message,
                errorType = exception.GetType().Name
            }
            : new GenericResponse(GetSafeMessage(statusCode, exception));

        var json = JsonSerializer.Serialize(response, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        });

        await context.Response.WriteAsync(json);
    }

    private static string GetSafeMessage(HttpStatusCode statusCode, Exception exception)
    {
        return statusCode switch
        {
            HttpStatusCode.BadRequest => exception.Message,
            HttpStatusCode.NotFound => exception.Message,
            HttpStatusCode.Forbidden => exception.Message,
            _ => "An unexpected error occurred."
        };
    }
}