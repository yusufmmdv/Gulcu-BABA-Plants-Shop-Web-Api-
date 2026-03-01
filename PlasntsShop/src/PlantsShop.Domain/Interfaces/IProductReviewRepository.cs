using PlantsShop.Domain.Entities;

namespace PlantsShop.Domain.Interfaces
{
    public interface IProductReviewRepository
    {
        Task<IEnumerable<ProductReview>> GetByProductIdAsync(int productId);
        Task<ProductReview?> GetByIdAsync(int id);
        Task<bool> HasUserReviewedAsync(int productId, string userId);
        Task<ProductReview> AddAsync(ProductReview review);
        Task DeleteAsync(int id);
    }
}
