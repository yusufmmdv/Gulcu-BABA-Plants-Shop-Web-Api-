using PlantsShop.Domain.Identity;

namespace PlantsShop.Domain.Entities
{
    public class Wishlist
    {
        public int Id { get; set; }
        public string UserId { get; set; } = default!;
        public ApplicationUser? User { get; set; }
        public List<WishlistItem> Items { get; set; } = new();
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
