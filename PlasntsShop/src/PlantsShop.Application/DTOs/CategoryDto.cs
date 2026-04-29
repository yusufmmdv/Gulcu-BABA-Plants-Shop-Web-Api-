namespace PlantsShop.Application.DTOs
{
    public class CategoryDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = default!;
        public string? NameRu { get; set; }
        public string? NameAz { get; set; }
        public string? ImageUrl { get; set; }
    }
}