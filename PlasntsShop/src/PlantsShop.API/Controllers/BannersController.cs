using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PlantsShop.Application.Services;

namespace PlantsShop.API.Controllers
{
    [ApiController]
    [Route("api/banners")]
    public class BannersController : ControllerBase
    {
        private readonly BannerService _bannerService;

        public BannersController(BannerService bannerService)
        {
            _bannerService = bannerService;
        }

        /// <summary>
        /// Get active banner (public)
        /// </summary>
        [HttpGet("active")]
        public async Task<IActionResult> GetActive()
        {
            var banner = await _bannerService.GetActiveAsync();
            if (banner == null) return NotFound();
            return Ok(banner);
        }

        /// <summary>
        /// Get all banners for slider (public)
        /// </summary>
        [HttpGet("all")]
        public async Task<IActionResult> GetAllPublic()
        {
            var banners = await _bannerService.GetAllAsync();
            return Ok(banners);
        }

        /// <summary>
        /// Get all banners (Admin only)
        /// </summary>
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAll()
        {
            var banners = await _bannerService.GetAllAsync();
            return Ok(banners);
        }

        /// <summary>
        /// Create banner (Admin only)
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromBody] CreateBannerRequest req)
        {
            var banner = await _bannerService.CreateAsync(req.Title, req.Subtitle, req.ImageUrl);
            return CreatedAtAction(nameof(GetActive), new { id = banner.Id }, banner);
        }

        /// <summary>
        /// Update banner (Admin only)
        /// </summary>
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, [FromBody] CreateBannerRequest req)
        {
            var banner = await _bannerService.UpdateAsync(id, req.Title, req.Subtitle, req.ImageUrl);
            return Ok(banner);
        }

        /// <summary>
        /// Activate a banner — deactivates all others (Admin only)
        /// </summary>
        [HttpPut("{id}/activate")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Activate(int id)
        {
            await _bannerService.ActivateAsync(id);
            return NoContent();
        }

        /// <summary>
        /// Deactivate a banner (Admin only)
        /// </summary>
        [HttpPut("{id}/deactivate")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Deactivate(int id)
        {
            await _bannerService.DeactivateAsync(id);
            return NoContent();
        }

        /// <summary>
        /// Delete banner (Admin only)
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            await _bannerService.DeleteAsync(id);
            return NoContent();
        }
    }

    public record CreateBannerRequest(string Title, string? Subtitle, string? ImageUrl);
}
