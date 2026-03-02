using AutoMapper;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using PlantsShop.Application.DTOs;
using PlantsShop.Domain.Entities;
using PlantsShop.Domain.Exceptions;
using PlantsShop.Domain.Interfaces;

namespace PlantsShop.Application.Services
{
    public class CategoryService
    {
        private readonly ICategoryRepository _repo;
        private readonly IMapper _mapper;
        private readonly IMemoryCache _cache;
        private readonly ILogger<CategoryService> _logger;

        private const string AllCategoriesCacheKey = "categories:all";
        private static readonly TimeSpan CacheDuration = TimeSpan.FromMinutes(5);

        public CategoryService(ICategoryRepository repo, IMapper mapper, IMemoryCache cache, ILogger<CategoryService> logger)
        {
            _repo = repo;
            _mapper = mapper;
            _cache = cache;
            _logger = logger;
        }

        public async Task<IEnumerable<CategoryDto>> GetAllAsync()
        {
            if (_cache.TryGetValue(AllCategoriesCacheKey, out IEnumerable<CategoryDto>? cached))
            {
                _logger.LogInformation("Categories served from cache");
                return cached!;
            }

            var categories = await _repo.GetAllAsync();
            var result = _mapper.Map<IEnumerable<CategoryDto>>(categories);

            _cache.Set(AllCategoriesCacheKey, result, CacheDuration);
            _logger.LogInformation("Categories loaded from DB and cached for {Duration}", CacheDuration);

            return result;
        }

        public async Task<CategoryDto?> GetByIdAsync(int id)
        {
            var category = await _repo.GetByIdAsync(id);
            if (category == null)
                throw new NotFoundException("Category", id);

            return _mapper.Map<CategoryDto>(category);
        }

        public async Task<CategoryDto> AddAsync(CategoryDto dto)
        {
            var entity = _mapper.Map<Category>(dto);
            var created = await _repo.AddAsync(entity);
            _cache.Remove(AllCategoriesCacheKey);
            return _mapper.Map<CategoryDto>(created);
        }

        public async Task UpdateAsync(CategoryDto dto)
        {
            var existing = await _repo.GetByIdAsync(dto.Id);
            if (existing == null)
                throw new NotFoundException("Category", dto.Id);

            existing.Name = dto.Name;
            if (dto.ImageUrl != null)
                existing.ImageUrl = dto.ImageUrl;

            await _repo.UpdateAsync(existing);
            _cache.Remove(AllCategoriesCacheKey);
        }

        public async Task UpdateImageAsync(int id, string imageUrl)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null)
                throw new NotFoundException("Category", id);

            existing.ImageUrl = imageUrl;
            await _repo.UpdateAsync(existing);
            _cache.Remove(AllCategoriesCacheKey);
        }

        public async Task DeleteAsync(int id)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null)
                throw new NotFoundException("Category", id);

            if (await _repo.HasProductsAsync(id))
                throw new InvalidOperationException("Cannot delete category because it has associated products. Reassign or delete the products first.");

            await _repo.DeleteAsync(id);
            _cache.Remove(AllCategoriesCacheKey);
        }
    }
}