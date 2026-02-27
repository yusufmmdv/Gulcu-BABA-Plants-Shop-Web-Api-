using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PlantsShop.Application.DTOs.Blog;
using PlantsShop.Application.Services;

namespace PlantsShop.API.Controllers
{
    [ApiController]
    [Route("api/blog")]
    public class BlogController : ControllerBase
    {
        private readonly BlogService _blogService;

        public BlogController(BlogService blogService)
        {
            _blogService = blogService;
        }

        /// <summary>
        /// Get all blogs (Admin only - includes unpublished)
        /// </summary>
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAll()
        {
            var blogs = await _blogService.GetAllBlogsAsync();
            return Ok(blogs);
        }

        /// <summary>
        /// Get published blogs (Public - anyone can access)
        /// </summary>
        [HttpGet("published")]
        public async Task<IActionResult> GetPublished()
        {
            var blogs = await _blogService.GetPublishedBlogsAsync();
            return Ok(blogs);
        }

        /// <summary>
        /// Get blog by ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var blog = await _blogService.GetBlogByIdAsync(id);
            return Ok(blog);
        }

        /// <summary>
        /// Get blog by slug (URL-friendly)
        /// </summary>
        [HttpGet("slug/{slug}")]
        public async Task<IActionResult> GetBySlug(string slug)
        {
            var blog = await _blogService.GetBlogBySlugAsync(slug);
            return Ok(blog);
        }

        /// <summary>
        /// Create new blog post (Admin only)
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromBody] CreateBlogDto dto)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .ToList();
                return BadRequest(new { error = string.Join(" | ", errors), errors });
            }

            var blog = await _blogService.CreateBlogAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = blog.Id }, blog);
        }

        /// <summary>
        /// Update blog post (Admin only)
        /// </summary>
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateBlogDto dto)
        {
            if (!ModelState.IsValid)
            {
                var errors = ModelState.Values
                    .SelectMany(v => v.Errors)
                    .Select(e => e.ErrorMessage)
                    .ToList();
                return BadRequest(new { error = string.Join(" | ", errors), errors });
            }

            var blog = await _blogService.UpdateBlogAsync(id, dto);
            return Ok(blog);
        }

        /// <summary>
        /// Delete blog post (Admin only)
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            await _blogService.DeleteBlogAsync(id);
            return NoContent();
        }
    }
}
