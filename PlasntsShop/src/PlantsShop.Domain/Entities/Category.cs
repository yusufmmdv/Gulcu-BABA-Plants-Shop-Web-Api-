namespace PlantsShop.Domain.Entities
{
    public class Category
    {
        public int Id { get; set; }
        public string Name { get; set; } = default!;
        public string? NameRu { get; set; }
        public string? NameAz { get; set; }
        public string? ImageUrl { get; set; }

        // Navigation Property
        public List<Product> Products { get; set; } = new();
    }
}