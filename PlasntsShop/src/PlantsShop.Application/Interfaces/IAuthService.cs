using PlantsShop.Application.DTOs.Auth;

namespace PlantsShop.Application.Interfaces
{
    public interface IAuthService
    {
        Task RegisterAsync(RegisterDto dto);
        Task RegisterAdminAsync(RegisterDto dto);
        Task<AuthResponseDto> LoginAsync(LoginDto dto);
        Task<string> GenerateEmailConfirmationTokenAsync(string email);
        Task<bool> ConfirmEmailAsync(string userId, string token);
        Task<AuthResponseDto> GoogleLoginAsync(string idToken);
        Task ForgotPasswordAsync(string email);
        Task<bool> ResetPasswordAsync(string userId, string token, string newPassword);
    }
}
