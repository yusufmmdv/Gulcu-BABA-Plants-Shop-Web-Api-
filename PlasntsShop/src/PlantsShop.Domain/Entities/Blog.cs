namespace PlantsShop.Domain.Entities
{
    public class Blog
    {
        public int Id { get; set; }
        public string Title { get; set; } = default!;
        public string Slug { get; set; } = default!; // URL-friendly version of title
        public string Content { get; set; } = default!;
        public string? Excerpt { get; set; } // Short description
        public string? ImageUrl { get; set; }
        public string? Author { get; set; }
        public bool IsPublished { get; set; } = false;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
        public DateTime? PublishedAt { get; set; }
        
        // Optional: Tags or Categories
        public string? Tags { get; set; } // Comma-separated tags
    }
}
