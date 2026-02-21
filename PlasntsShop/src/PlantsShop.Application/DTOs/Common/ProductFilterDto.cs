namespace PlantsShop.Application.DTOs.Common
{
    public class ProductFilterDto
    {
        public string? SearchTerm { get; set; }
        public int? CategoryId { get; set; }
        public decimal? MinPrice { get; set; }
        public decimal? MaxPrice { get; set; }
        public string? SortBy { get; set; } // "name", "price", "date"
        public bool SortDescending { get; set; } = false;
    }
}
