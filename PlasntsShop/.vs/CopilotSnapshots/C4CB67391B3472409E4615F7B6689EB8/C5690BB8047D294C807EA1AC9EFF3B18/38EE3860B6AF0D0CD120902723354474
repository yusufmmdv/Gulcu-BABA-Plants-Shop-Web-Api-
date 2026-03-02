using AutoMapper;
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

        public CategoryService(ICategoryRepository repo, IMapper mapper)
        {
            _repo = repo;
            _mapper = mapper;
        }

        public async Task<IEnumerable<CategoryDto>> GetAllAsync()
        {
            var categories = await _repo.GetAllAsync();
            return _mapper.Map<IEnumerable<CategoryDto>>(categories);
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
        }

        public async Task UpdateImageAsync(int id, string imageUrl)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null)
                throw new NotFoundException("Category", id);

            existing.ImageUrl = imageUrl;
            await _repo.UpdateAsync(existing);
        }

        public async Task DeleteAsync(int id)
        {
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null)
                throw new NotFoundException("Category", id);

            if (await _repo.HasProductsAsync(id))
                throw new InvalidOperationException("Cannot delete category because it has associated products. Reassign or delete the products first.");

            await _repo.DeleteAsync(id);
        }
    }
}