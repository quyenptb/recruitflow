using System.ComponentModel.DataAnnotations;

namespace RecruitFlow.Api.DTOs.Auth;


/// <summary>
/// DTO representing a login request payload with security validations.
/// </summary>
public record LoginRequest(
    [Required][EmailAddress][MaxLength(200)] string Email,
    [Required][MinLength(6)][MaxLength(100)] string Password);

/// <summary>
/// DTO returned upon a successful authentication token generation flow.
/// </summary>
public record AuthResponse(
    string Token,
    Guid Id,
    string FullName,
    string Email,
    string Role);