using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PlantsShop.Domain.Identity;

namespace PlantsShop.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DebugController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly RoleManager<IdentityRole> _roleManager;

        public DebugController(UserManager<ApplicationUser> userManager, RoleManager<IdentityRole> roleManager)
        {
            _userManager = userManager;
            _roleManager = roleManager;
        }

        [HttpGet("check-admin")]
        public async Task<IActionResult> CheckAdmin()
        {
            var admin = await _userManager.FindByEmailAsync("admin@plantsshop.com");
            
            if (admin == null)
            {
                return Ok(new
                {
                    exists = false,
                    message = "Admin user does not exist in database"
                });
            }

            var roles = await _userManager.GetRolesAsync(admin);

            return Ok(new
            {
                exists = true,
                email = admin.Email,
                username = admin.UserName,
                emailConfirmed = admin.EmailConfirmed,
                roles = roles,
                hasAdminRole = roles.Contains("Admin"),
                message = roles.Contains("Admin") 
                    ? "? Admin user exists with Admin role" 
                    : "?? Admin user exists but WITHOUT Admin role"
            });
        }

        [HttpGet("check-roles")]
        public async Task<IActionResult> CheckRoles()
        {
            var roles = await _roleManager.Roles.ToListAsync();
            
            return Ok(new
            {
                totalRoles = roles.Count,
                roles = roles.Select(r => new
                {
                    id = r.Id,
                    name = r.Name,
                    normalizedName = r.NormalizedName
                }),
                hasAdminRole = await _roleManager.RoleExistsAsync("Admin"),
                hasUserRole = await _roleManager.RoleExistsAsync("User")
            });
        }

        [HttpGet("all-users")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _userManager.Users.ToListAsync();
            
            var userList = new List<object>();
            
            foreach (var user in users)
            {
                var roles = await _userManager.GetRolesAsync(user);
                userList.Add(new
                {
                    email = user.Email,
                    username = user.UserName,
                    emailConfirmed = user.EmailConfirmed,
                    roles = roles
                });
            }

            return Ok(new
            {
                totalUsers = users.Count,
                users = userList
            });
        }

        [HttpPost("fix-admin-role")]
        public async Task<IActionResult> FixAdminRole()
        {
            var admin = await _userManager.FindByEmailAsync("admin@plantsshop.com");
            
            if (admin == null)
            {
                return BadRequest(new { error = "Admin user not found" });
            }

            var roles = await _userManager.GetRolesAsync(admin);
            
            if (roles.Contains("Admin"))
            {
                return Ok(new { message = "Admin already has Admin role" });
            }

            // Remove User role if exists
            if (roles.Contains("User"))
            {
                await _userManager.RemoveFromRoleAsync(admin, "User");
            }

            // Add Admin role
            var result = await _userManager.AddToRoleAsync(admin, "Admin");
            
            if (result.Succeeded)
            {
                var newRoles = await _userManager.GetRolesAsync(admin);
                return Ok(new
                {
                    message = "? Successfully added Admin role",
                    roles = newRoles
                });
            }

            return BadRequest(new
            {
                error = "Failed to add Admin role",
                errors = result.Errors.Select(e => e.Description)
            });
        }

        [HttpPost("reset-admin")]
        public async Task<IActionResult> ResetAdmin()
        {
            // Find existing admin
            var existingAdmin = await _userManager.FindByEmailAsync("admin@plantsshop.com");
            
            if (existingAdmin != null)
            {
                // Delete existing admin
                await _userManager.DeleteAsync(existingAdmin);
            }

            // Create new admin
            var newAdmin = new ApplicationUser
            {
                UserName = "admin@plantsshop.com",
                Email = "admin@plantsshop.com",
                EmailConfirmed = true,
                FirstName = "Admin",
                LastName = "User",
                CreatedAt = DateTime.UtcNow
            };

            var createResult = await _userManager.CreateAsync(newAdmin, "Admin123!");
            
            if (!createResult.Succeeded)
            {
                return BadRequest(new
                {
                    error = "Failed to create admin user",
                    errors = createResult.Errors.Select(e => e.Description)
                });
            }

            // Add Admin role
            var addRoleResult = await _userManager.AddToRoleAsync(newAdmin, "Admin");
            
            if (!addRoleResult.Succeeded)
            {
                return BadRequest(new
                {
                    error = "Failed to add Admin role",
                    errors = addRoleResult.Errors.Select(e => e.Description)
                });
            }

            var roles = await _userManager.GetRolesAsync(newAdmin);

            return Ok(new
            {
                message = "? Admin user reset successfully",
                email = newAdmin.Email,
                roles = roles
            });
        }
    }
}
