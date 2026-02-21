using PlantsShop.Domain.Entities;

namespace PlantsShop.Domain.Interfaces
{
    public interface ICartRepository
    {
        Task<Cart?> GetByUserIdAsync(string userId);
        Task<Cart?> GetByIdAsync(int id);
        Task<Cart> AddAsync(Cart cart);
        Task UpdateAsync(Cart cart);
        Task DeleteAsync(int id);
        Task<CartItem?> GetCartItemAsync(int cartId, int productId);
    }
}
