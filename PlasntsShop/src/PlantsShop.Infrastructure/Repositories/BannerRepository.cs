using Microsoft.EntityFrameworkCore;
using PlantsShop.Domain.Entities;
using PlantsShop.Domain.Interfaces;
using PlantsShop.Infrastructure.Data;

namespace PlantsShop.Infrastructure.Repositories
{
    public class BannerRepository : IBannerRepository
    {
        private readonly AppDbContext _context;

        public BannerRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<Banner>> GetAllAsync()
        {
            return await _context.Banners
                .OrderByDescending(b => b.CreatedAt)
                .ToListAsync();
        }

        public async Task<Banner?> GetActiveAsync()
        {
            return await _context.Banners
                .FirstOrDefaultAsync(b => b.IsActive);
        }

        public async Task<Banner?> GetByIdAsync(int id)
        {
            return await _context.Banners.FindAsync(id);
        }

        public async Task<Banner> AddAsync(Banner banner)
        {
            _context.Banners.Add(banner);
            await _context.SaveChangesAsync();
            return banner;
        }

        public async Task UpdateAsync(Banner banner)
        {
            _context.Banners.Update(banner);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var banner = await GetByIdAsync(id);
            if (banner != null)
            {
                _context.Banners.Remove(banner);
                await _context.SaveChangesAsync();
            }
        }

        public async Task DeactivateAllAsync()
        {
            var activeBanners = await _context.Banners.Where(b => b.IsActive).ToListAsync();
            foreach (var b in activeBanners)
                b.IsActive = false;
            await _context.SaveChangesAsync();
        }
    }
}
