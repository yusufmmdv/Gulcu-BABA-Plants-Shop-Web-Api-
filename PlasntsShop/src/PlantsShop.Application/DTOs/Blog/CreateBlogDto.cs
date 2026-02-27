namespace PlantsShop.Application.DTOs.Blog
{
    public class CreateBlogDto
    {
        public string Title { get; set; } = default!;
        public string Content { get; set; } = default!;
        public string? Excerpt { get; set; }
        public string? ImageUrl { get; set; }
        public string? Author { get; set; }
        public bool IsPublished { get; set; } = false;
        public string? Tags { get; set; }
    }
}
