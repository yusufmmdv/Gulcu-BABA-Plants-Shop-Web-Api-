using AutoMapper;
using PlantsShop.Application.DTOs.Blog;
using PlantsShop.Domain.Entities;

namespace PlantsShop.Application.Mapping
{
    public class BlogProfile : Profile
    {
        public BlogProfile()
        {
            CreateMap<Blog, BlogDto>();
            
            CreateMap<CreateBlogDto, Blog>()
                .ForMember(dest => dest.Slug, opt => opt.MapFrom(src => GenerateSlug(src.Title)))
                .ForMember(dest => dest.CreatedAt, opt => opt.MapFrom(_ => DateTime.UtcNow))
                .ForMember(dest => dest.PublishedAt, opt => opt.MapFrom(src => src.IsPublished ? DateTime.UtcNow : (DateTime?)null));
            
            CreateMap<UpdateBlogDto, Blog>()
                .ForMember(dest => dest.Slug, opt => opt.MapFrom(src => GenerateSlug(src.Title)))
                .ForMember(dest => dest.UpdatedAt, opt => opt.MapFrom(_ => DateTime.UtcNow))
                .ForMember(dest => dest.PublishedAt, opt => opt.MapFrom((src, dest) => 
                    src.IsPublished && !dest.IsPublished ? DateTime.UtcNow : dest.PublishedAt));
        }

        private static string GenerateSlug(string title)
        {
            if (string.IsNullOrWhiteSpace(title))
                return string.Empty;

            // Convert to lowercase
            var slug = title.ToLowerInvariant();

            // Replace spaces with hyphens
            slug = slug.Replace(" ", "-");

            // Remove invalid characters
            slug = System.Text.RegularExpressions.Regex.Replace(slug, @"[^a-z0-9\-]", "");

            // Remove duplicate hyphens
            slug = System.Text.RegularExpressions.Regex.Replace(slug, @"-+", "-");

            // Trim hyphens from ends
            slug = slug.Trim('-');

            return slug;
        }
    }
}
