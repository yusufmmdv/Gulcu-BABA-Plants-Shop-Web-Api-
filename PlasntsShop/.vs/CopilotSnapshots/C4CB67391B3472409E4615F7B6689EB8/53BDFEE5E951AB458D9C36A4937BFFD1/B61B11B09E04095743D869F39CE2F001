using AutoMapper;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Logging;
using PlantsShop.Application.DTOs;
using PlantsShop.Application.DTOs.Common;
using PlantsShop.Domain.Entities;
using PlantsShop.Domain.Exceptions;
using PlantsShop.Domain.Interfaces;

namespace PlantsShop.Application.Services
{
    public class ProductService
    {
        private readonly IProductRepository _repo;
        private readonly IMapper _mapper;
        private readonly IMemoryCache _cache;
        private readonly ILogger<ProductService> _logger;

        private const string AllProductsCacheKey = "products:all";
        private static readonly TimeSpan CacheDuration = TimeSpan.FromMinutes(5);

        public ProductService(IProductRepository repo, IMapper mapper, IMemoryCache cache, ILogger<ProductService> logger)
        {
            _repo = repo;
            _mapper = mapper;
            _cache = cache;
            _logger = logger;
        }

        public async Task<IEnumerable<ProductDto>> GetAllAsync()
        {
            if (_cache.TryGetValue(AllProductsCacheKey, out IEnumerable<ProductDto>? cached))
            {
                _logger.LogInformation("Products served from cache");
                return cached!;
            }

            var products = await _repo.GetAllAsync();
            var result = _mapper.Map<IEnumerable<ProductDto>>(products);

            _cache.Set(AllProductsCacheKey, result, CacheDuration);
            _logger.LogInformation("Products loaded from DB and cached for {Duration}", CacheDuration);

            return result;
        }

        public async Task<PagedResult<ProductDto>> GetPagedAsync(
            PaginationParams pagination,
            ProductFilterDto? filter = null)
        {
            var products = await _repo.GetAllAsync();
            var query = products.AsQueryable();

            if (filter != null)
            {
                if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
                {
                    var searchTerm = filter.SearchTerm.ToLower();
                    query = query.Where(p =>
                        p.Name.ToLower().Contains(searchTerm) ||
                        (p.Description != null && p.Description.ToLower().Contains(searchTerm)));
                }

                if (filter.CategoryId.HasValue)
                    query = query.Where(p => p.CategoryId == filter.CategoryId.Value);

                if (filter.MinPrice.HasValue)
                    query = query.Where(p => p.Price >= filter.MinPrice.Value);

                if (filter.MaxPrice.HasValue)
                    query = query.Where(p => p.Price <= filter.MaxPrice.Value);

                query = filter.SortBy?.ToLower() switch
                {
                    "name" => filter.SortDescending
                        ? query.OrderByDescending(p => p.Name)
                        : query.OrderBy(p => p.Name),
                    "price" => filter.SortDescending
                        ? query.OrderByDescending(p => p.Price)
                        : query.OrderBy(p => p.Price),
                    "date" => filter.SortDescending
                        ? query.OrderByDescending(p => p.CreatedAt)
                        : query.OrderBy(p => p.CreatedAt),
                    _ => query.OrderBy(p => p.Id)
                };
            }
            else
            {
                query = query.OrderBy(p => p.Id);
            }

            var totalCount = query.Count();

            var items = query
                .Skip((pagination.PageNumber - 1) * pagination.PageSize)
                .Take(pagination.PageSize)
                .ToList();

            return new PagedResult<ProductDto>
            {
                Items = _mapper.Map<IEnumerable<ProductDto>>(items),
                TotalCount = totalCount,
                PageNumber = pagination.PageNumber,
                PageSize = pagination.PageSize
            };
        }

        public async Task<ProductDto?> GetByIdAsync(int id)
        {
            var cacheKey = $"product:{id}";
            if (_cache.TryGetValue(cacheKey, out ProductDto? cached))
                return cached;

            var product = await _repo.GetByIdAsync(id);
            if (product == null)
                return null;

            var result = _mapper.Map<ProductDto>(product);
            _cache.Set(cacheKey, result, CacheDuration);
            return result;
        }

        public async Task<ProductDto> AddAsync(ProductDto dto)
        {
            var entity = _mapper.Map<Product>(dto);
            var created = await _repo.AddAsync(entity);
            _cache.Remove(AllProductsCacheKey);
            return _mapper.Map<ProductDto>(created);
        }

        public async Task UpdateAsync(ProductDto dto)
        {
            var existing = await _repo.GetByIdAsync(dto.Id);
            if (existing == null)
                throw new NotFoundException("Product", dto.Id);

            var entity = _mapper.Map<Product>(dto);
            await _repo.UpdateAsync(entity);
            _cache.Remove(AllProductsCacheKey);
            _cache.Remove($"product:{dto.Id}");
        }

        public async Task DeleteAsync(int id)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null)
                throw new NotFoundException("Product", id);

            await _repo.DeleteAsync(id);
            _cache.Remove(AllProductsCacheKey);
            _cache.Remove($"product:{id}");
        }

        public async Task UpdateImageUrlAsync(int productId, string imageUrl)
        {
            var product = await _repo.GetByIdAsync(productId);
            if (product == null)
                throw new NotFoundException("Product", productId);

            product.ImageUrl = imageUrl;
            await _repo.UpdateAsync(product);
            _cache.Remove(AllProductsCacheKey);
            _cache.Remove($"product:{productId}");
        }
    }
}