namespace RecruitFlow.Api.DTOs.Shared;

public record PagedResponse<T>(
    IEnumerable<T> Items, 
    int Page, 
    int PageSize, 
    int TotalCount, 
    int TotalPages);