using Google.Apis.Auth;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using PlantsShop.Application.DTOs.Auth;
using PlantsShop.Application.Interfaces;
using PlantsShop.Domain.Identity;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;

namespace PlantsShop.Application.Services
{
    public class AuthService : IAuthService
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IConfiguration _config;
        private readonly IEmailService _emailService;
        private readonly ILogger<AuthService> _logger;

        public AuthService(UserManager<ApplicationUser> userManager, IConfiguration config, IEmailService emailService, ILogger<AuthService> logger)
        {
            _userManager = userManager;
            _config = config;
            _emailService = emailService;
            _logger = logger;
        }

        public async Task RegisterAsync(RegisterDto dto)
        {
            var user = new ApplicationUser
            {
                UserName = dto.Email,
                Email = dto.Email,
                FirstName = dto.FirstName,
                LastName = dto.LastName,
                EmailConfirmed = false
            };

            var result = await _userManager.CreateAsync(user, dto.Password);
            if (!result.Succeeded)
            {
                var errors = string.Join(", ", result.Errors.Select(e => e.Description));
                _logger.LogWarning("Registration failed for {Email}: {Errors}", dto.Email, errors);
                throw new Exception(errors);
            }

            await _userManager.AddToRoleAsync(user, "User");
            _logger.LogInformation("New user registered: {Email}", dto.Email);

            var token = await _userManager.GenerateEmailConfirmationTokenAsync(user);
            var encodedToken = Uri.EscapeDataString(token);
            var frontendUrl = _config["App:FrontendUrl"] ?? "http://localhost:5500";
            var confirmationLink = $"{frontendUrl}/email-confirm.html?userId={user.Id}&token={encodedToken}";

            await _emailService.SendEmailConfirmationAsync(user.Email!, $"{user.FirstName} {user.LastName}".Trim(), confirmationLink);
        }

        public async Task RegisterAdminAsync(RegisterDto dto)
        {
            var user = new ApplicationUser
            {
                UserName = dto.Email,
                Email = dto.Email,
                FirstName = dto.FirstName,
                LastName = dto.LastName
            };

            var result = await _userManager.CreateAsync(user, dto.Password);
            if (!result.Succeeded)
                throw new Exception(string.Join(", ", result.Errors.Select(e => e.Description)));

            await _userManager.AddToRoleAsync(user, "Admin");
            _logger.LogInformation("New admin registered: {Email}", dto.Email);
        }

        public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
        {
            var user = await _userManager.FindByEmailAsync(dto.Email);
            if (user == null || !await _userManager.CheckPasswordAsync(user, dto.Password))
            {
                _logger.LogWarning("Failed login attempt for {Email}", dto.Email);
                throw new Exception("Invalid credentials");
            }

            if (!user.EmailConfirmed)
                throw new Exception("EMAIL_NOT_CONFIRMED");

            _logger.LogInformation("User logged in: {Email}", dto.Email);
            return await BuildAuthResponseAsync(user);
        }

        public async Task<string> GenerateEmailConfirmationTokenAsync(string email)
        {
            var user = await _userManager.FindByEmailAsync(email)
                ?? throw new Exception("User not found");

            if (user.EmailConfirmed)
                throw new Exception("Email already confirmed");

            var token = await _userManager.GenerateEmailConfirmationTokenAsync(user);
            var encodedToken = Uri.EscapeDataString(token);
            var frontendUrl = _config["App:FrontendUrl"] ?? "http://localhost:5500";
            var confirmationLink = $"{frontendUrl}/email-confirm.html?userId={user.Id}&token={encodedToken}";

            await _emailService.SendEmailConfirmationAsync(user.Email!, $"{user.FirstName} {user.LastName}".Trim(), confirmationLink);
            return confirmationLink;
        }

        public async Task<bool> ConfirmEmailAsync(string userId, string token)
        {
            var user = await _userManager.FindByIdAsync(userId);
            if (user == null) return false;

            var decodedToken = Uri.UnescapeDataString(token);
            var result = await _userManager.ConfirmEmailAsync(user, decodedToken);

            if (result.Succeeded)
                _logger.LogInformation("Email confirmed for user {UserId}", userId);
            else
                _logger.LogWarning("Email confirmation failed for user {UserId}", userId);

            return result.Succeeded;
        }

        public async Task<AuthResponseDto> GoogleLoginAsync(string idToken)
        {
            var settings = new GoogleJsonWebSignature.ValidationSettings
            {
                Audience = new[] { _config["Google:ClientId"] }
            };

            GoogleJsonWebSignature.Payload payload;
            try
            {
                payload = await GoogleJsonWebSignature.ValidateAsync(idToken, settings);
            }
            catch
            {
                _logger.LogWarning("Invalid Google token received");
                throw new Exception("Invalid Google token");
            }

            var user = await _userManager.FindByEmailAsync(payload.Email);
            if (user == null)
            {
                user = new ApplicationUser
                {
                    UserName = payload.Email,
                    Email = payload.Email,
                    FirstName = payload.GivenName ?? "",
                    LastName = payload.FamilyName ?? "",
                    EmailConfirmed = true
                };

                var result = await _userManager.CreateAsync(user);
                if (!result.Succeeded)
                    throw new Exception(string.Join(", ", result.Errors.Select(e => e.Description)));

                await _userManager.AddToRoleAsync(user, "User");
                _logger.LogInformation("New user registered via Google: {Email}", payload.Email);
            }
            else if (!user.EmailConfirmed)
            {
                user.EmailConfirmed = true;
                await _userManager.UpdateAsync(user);
            }

            _logger.LogInformation("User logged in via Google: {Email}", payload.Email);
            return await BuildAuthResponseAsync(user);
        }

        public async Task ForgotPasswordAsync(string email)
        {
            var user = await _userManager.FindByEmailAsync(email);
            if (user == null || !user.EmailConfirmed)
            {
                _logger.LogWarning("Forgot password requested for unknown/unconfirmed email: {Email}", email);
                return;
            }

            var token = await _userManager.GeneratePasswordResetTokenAsync(user);
            var encodedToken = Uri.EscapeDataString(token);
            var frontendUrl = _config["App:FrontendUrl"] ?? "http://localhost:5500";
            var resetLink = $"{frontendUrl}/reset-password.html?userId={user.Id}&token={encodedToken}";

            var name = $"{user.FirstName} {user.LastName}".Trim();
            if (string.IsNullOrEmpty(name)) name = user.Email!;

            await _emailService.SendPasswordResetAsync(user.Email!, name, resetLink);
            _logger.LogInformation("Password reset email sent to {Email}", email);
        }

        public async Task<bool> ResetPasswordAsync(string userId, string token, string newPassword)
        {
            var user = await _userManager.FindByIdAsync(userId);
            if (user == null) return false;

            var decodedToken = Uri.UnescapeDataString(token);
            var result = await _userManager.ResetPasswordAsync(user, decodedToken, newPassword);

            if (result.Succeeded)
                _logger.LogInformation("Password reset successfully for user {UserId}", userId);
            else
                _logger.LogWarning("Password reset failed for user {UserId}: {Errors}", userId,
                    string.Join(", ", result.Errors.Select(e => e.Description)));

            return result.Succeeded;
        }

        private async Task<AuthResponseDto> BuildAuthResponseAsync(ApplicationUser user)
        {
            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id),
                new Claim(ClaimTypes.Email, user.Email!)
            };

            var roles = await _userManager.GetRolesAsync(user);
            claims.AddRange(roles.Select(r => new Claim(ClaimTypes.Role, r)));

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Issuer"],
                audience: _config["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddDays(7),
                signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
            );

            return new AuthResponseDto
            {
                Token = new JwtSecurityTokenHandler().WriteToken(token),
                ExpireAt = token.ValidTo,
                Email = user.Email!,
                Roles = roles.ToList()
            };
        }
    }
}
