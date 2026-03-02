namespace PlantsShop.Domain.Entities
{
    public class Banner
    {
        public int Id { get; set; }
        public string Title { get; set; } = default!;
        public string? Subtitle { get; set; }
        public string? ImageUrl { get; set; }
        public bool IsActive { get; set; } = false;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
    }
}
