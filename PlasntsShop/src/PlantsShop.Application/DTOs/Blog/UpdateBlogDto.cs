namespace PlantsShop.Application.DTOs.Blog
{
    public class UpdateBlogDto
    {
        public string Title { get; set; } = default!;
        public string Content { get; set; } = default!;
        public string? Excerpt { get; set; }
        public string? ImageUrl { get; set; }
        public string? Author { get; set; }
        public bool IsPublished { get; set; }
        public string? Tags { get; set; }
    }
}
