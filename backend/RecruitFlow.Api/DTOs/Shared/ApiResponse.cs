namespace RecruitFlow.Api.DTOs.Shared;

public record ApiResponse<T>(T Data, string? Message = null);

public record GenericResponse(string Message);