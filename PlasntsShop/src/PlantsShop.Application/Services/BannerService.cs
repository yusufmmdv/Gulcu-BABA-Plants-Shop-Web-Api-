using PlantsShop.Domain.Entities;
using PlantsShop.Domain.Exceptions;
using PlantsShop.Domain.Interfaces;

namespace PlantsShop.Application.Services
{
    public class BannerService
    {
        private readonly IBannerRepository _bannerRepository;

        public BannerService(IBannerRepository bannerRepository)
        {
            _bannerRepository = bannerRepository;
        }

        public async Task<IEnumerable<Banner>> GetAllAsync()
        {
            return await _bannerRepository.GetAllAsync();
        }

        public async Task<Banner?> GetActiveAsync()
        {
            return await _bannerRepository.GetActiveAsync();
        }

        public async Task<Banner> CreateAsync(string title, string? subtitle, string? imageUrl)
        {
            var banner = new Banner
            {
                Title = title,
                Subtitle = subtitle,
                ImageUrl = imageUrl,
                IsActive = false,
                CreatedAt = DateTime.UtcNow
            };
            return await _bannerRepository.AddAsync(banner);
        }

        public async Task<Banner> UpdateAsync(int id, string title, string? subtitle, string? imageUrl)
        {
            var banner = await _bannerRepository.GetByIdAsync(id)
                ?? throw new NotFoundException($"Banner with ID {id} not found");

            banner.Title = title;
            banner.Subtitle = subtitle;
            banner.ImageUrl = imageUrl;
            banner.UpdatedAt = DateTime.UtcNow;

            await _bannerRepository.UpdateAsync(banner);
            return banner;
        }

        public async Task ActivateAsync(int id)
        {
            var banner = await _bannerRepository.GetByIdAsync(id)
                ?? throw new NotFoundException($"Banner with ID {id} not found");

            await _bannerRepository.DeactivateAllAsync();
            banner.IsActive = true;
            banner.UpdatedAt = DateTime.UtcNow;
            await _bannerRepository.UpdateAsync(banner);
        }

        public async Task DeactivateAsync(int id)
        {
            var banner = await _bannerRepository.GetByIdAsync(id)
                ?? throw new NotFoundException($"Banner with ID {id} not found");

            banner.IsActive = false;
            banner.UpdatedAt = DateTime.UtcNow;
            await _bannerRepository.UpdateAsync(banner);
        }

        public async Task DeleteAsync(int id)
        {
            var banner = await _bannerRepository.GetByIdAsync(id)
                ?? throw new NotFoundException($"Banner with ID {id} not found");

            await _bannerRepository.DeleteAsync(id);
        }
    }
}
