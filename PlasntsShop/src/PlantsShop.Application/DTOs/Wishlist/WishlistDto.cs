namespace PlantsShop.Application.DTOs.Wishlist
{
    public class WishlistDto
    {
        public int Id { get; set; }
        public string UserId { get; set; } = default!;
        public List<WishlistItemDto> Items { get; set; } = new();
        public int TotalItems => Items.Count;
    }
}
