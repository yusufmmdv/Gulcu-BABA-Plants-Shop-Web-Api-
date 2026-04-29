using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PlantsShop.Application.DTOs;
using PlantsShop.Application.Services;

namespace PlantsShop.API.Controllers
{
    [ApiController]
    [Route("api/site-settings")]
    public class SiteSettingsController : ControllerBase
    {
        private readonly SiteSettingsService _service;

        public SiteSettingsController(SiteSettingsService service)
        {
            _service = service;
        }

        /// <summary>
        /// Get site settings (public - currency, banners, contact)
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> Get()
        {
            var settings = await _service.GetAsync();
            return Ok(settings);
        }

        /// <summary>
        /// Save site settings (Admin only)
        /// </summary>
        [HttpPut]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Save([FromBody] SiteSettingsDto dto)
        {
            var saved = await _service.SaveAsync(dto);
            return Ok(saved);
        }
    }
}
