using AutoMapper;
using PlantsShop.Application.DTOs.Blog;
using PlantsShop.Domain.Entities;
using PlantsShop.Domain.Exceptions;
using PlantsShop.Domain.Interfaces;

namespace PlantsShop.Application.Services
{
    public class BlogService
    {
        private readonly IBlogRepository _blogRepository;
        private readonly IMapper _mapper;

        public BlogService(IBlogRepository blogRepository, IMapper mapper)
        {
            _blogRepository = blogRepository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<BlogDto>> GetAllBlogsAsync()
        {
            var blogs = await _blogRepository.GetAllAsync();
            return _mapper.Map<IEnumerable<BlogDto>>(blogs);
        }

        public async Task<IEnumerable<BlogDto>> GetPublishedBlogsAsync()
        {
            var blogs = await _blogRepository.GetPublishedAsync();
            return _mapper.Map<IEnumerable<BlogDto>>(blogs);
        }

        public async Task<BlogDto> GetBlogByIdAsync(int id)
        {
            var blog = await _blogRepository.GetByIdAsync(id);
            if (blog == null)
                throw new NotFoundException($"Blog with ID {id} not found");

            return _mapper.Map<BlogDto>(blog);
        }

        public async Task<BlogDto> GetBlogBySlugAsync(string slug)
        {
            var blog = await _blogRepository.GetBySlugAsync(slug);
            if (blog == null)
                throw new NotFoundException($"Blog with slug '{slug}' not found");

            return _mapper.Map<BlogDto>(blog);
        }

        public async Task<BlogDto> CreateBlogAsync(CreateBlogDto dto)
        {
            // Check if slug already exists
            var slug = GenerateSlug(dto.Title);
            if (await _blogRepository.SlugExistsAsync(slug))
            {
                // Append timestamp to make it unique
                slug = $"{slug}-{DateTime.UtcNow.Ticks}";
            }

            var blog = _mapper.Map<Blog>(dto);
            blog.Slug = slug;

            var createdBlog = await _blogRepository.AddAsync(blog);
            return _mapper.Map<BlogDto>(createdBlog);
        }

        public async Task<BlogDto> UpdateBlogAsync(int id, UpdateBlogDto dto)
        {
            var existingBlog = await _blogRepository.GetByIdAsync(id);
            if (existingBlog == null)
                throw new NotFoundException($"Blog with ID {id} not found");

            // Check if new slug conflicts with another blog
            var newSlug = GenerateSlug(dto.Title);
            if (await _blogRepository.SlugExistsAsync(newSlug, id))
            {
                // Append timestamp to make it unique
                newSlug = $"{newSlug}-{DateTime.UtcNow.Ticks}";
            }

            _mapper.Map(dto, existingBlog);
            existingBlog.Slug = newSlug;
            existingBlog.UpdatedAt = DateTime.UtcNow;

            // Set PublishedAt if being published for first time
            if (dto.IsPublished && !existingBlog.IsPublished)
            {
                existingBlog.PublishedAt = DateTime.UtcNow;
            }

            await _blogRepository.UpdateAsync(existingBlog);
            return _mapper.Map<BlogDto>(existingBlog);
        }

        public async Task DeleteBlogAsync(int id)
        {
            var blog = await _blogRepository.GetByIdAsync(id);
            if (blog == null)
                throw new NotFoundException($"Blog with ID {id} not found");

            await _blogRepository.DeleteAsync(id);
        }

        private static string GenerateSlug(string title)
        {
            if (string.IsNullOrWhiteSpace(title))
                return string.Empty;

            var slug = title.ToLowerInvariant();
            slug = slug.Replace(" ", "-");
            slug = System.Text.RegularExpressions.Regex.Replace(slug, @"[^a-z0-9\-]", "");
            slug = System.Text.RegularExpressions.Regex.Replace(slug, @"-+", "-");
            slug = slug.Trim('-');

            return slug;
        }
    }
}
