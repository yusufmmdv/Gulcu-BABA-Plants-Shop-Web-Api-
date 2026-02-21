using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PlantsShop.Application.Services;
using System.Security.Claims;

namespace PlantsShop.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class WishlistController : ControllerBase
    {
        private readonly WishlistService _service;

        public WishlistController(WishlistService service)
        {
            _service = service;
        }

        private string GetUserId() => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

        [HttpGet]
        public async Task<IActionResult> GetMyWishlist()
        {
            var wishlist = await _service.GetWishlistByUserIdAsync(GetUserId());
            return Ok(wishlist);
        }

        [HttpPost("add/{productId}")]
        public async Task<IActionResult> AddToWishlist(int productId)
        {
            var wishlist = await _service.AddToWishlistAsync(GetUserId(), productId);
            return Ok(wishlist);
        }

        [HttpDelete("remove/{productId}")]
        public async Task<IActionResult> RemoveFromWishlist(int productId)
        {
            await _service.RemoveFromWishlistAsync(GetUserId(), productId);
            return NoContent();
        }

        [HttpDelete("clear")]
        public async Task<IActionResult> ClearWishlist()
        {
            await _service.ClearWishlistAsync(GetUserId());
            return NoContent();
        }
    }
}
