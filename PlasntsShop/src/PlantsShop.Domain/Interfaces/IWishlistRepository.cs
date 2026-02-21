using PlantsShop.Domain.Entities;

namespace PlantsShop.Domain.Interfaces
{
    public interface IWishlistRepository
    {
        Task<Wishlist?> GetByUserIdAsync(string userId);
        Task<Wishlist> AddAsync(Wishlist wishlist);
        Task UpdateAsync(Wishlist wishlist);
        Task<WishlistItem?> GetWishlistItemAsync(int wishlistId, int productId);
    }
}
