namespace PlantsShop.Application.DTOs
{
    public class ProductDto
    {
        public int Id { get; set; } // для обновления
        public string Name { get; set; } = default!;
        public string? Description { get; set; }
        public decimal Price { get; set; }
        public string? ImageUrl { get; set; }
        public int Stock { get; set; }
        public bool IsActive { get; set; } = true;

        // ✅ Добавляем CategoryId
        public int CategoryId { get; set; }
        public string? CategoryName { get; set; }

        // Plant Care Guide
        public string? CareLight { get; set; }
        public string? CareWater { get; set; }
        public string? CareTemperature { get; set; }
        public string? CareDifficulty { get; set; }

        // Size: Small | Medium | Large
        public string? Size { get; set; }
    }
}
