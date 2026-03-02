using PlantsShop.Domain.Entities;

namespace PlantsShop.Domain.Interfaces
{
    public interface IBannerRepository
    {
        Task<IEnumerable<Banner>> GetAllAsync();
        Task<Banner?> GetActiveAsync();
        Task<Banner?> GetByIdAsync(int id);
        Task<Banner> AddAsync(Banner banner);
        Task UpdateAsync(Banner banner);
        Task DeleteAsync(int id);
        Task DeactivateAllAsync();
    }
}
