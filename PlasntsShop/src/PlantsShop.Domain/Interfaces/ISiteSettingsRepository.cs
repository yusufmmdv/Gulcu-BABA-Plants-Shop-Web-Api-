using PlantsShop.Domain.Entities;

namespace PlantsShop.Domain.Interfaces
{
    public interface ISiteSettingsRepository
    {
        Task<SiteSettings> GetAsync();
        Task<SiteSettings> SaveAsync(SiteSettings settings);
    }
}
