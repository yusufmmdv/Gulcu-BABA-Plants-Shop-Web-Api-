using AutoMapper;
using PlantsShop.Application.DTOs;
using PlantsShop.Domain.Entities;

namespace PlantsShop.Application.Mapping
{
    public class CategoryProfile : Profile
    {
        public CategoryProfile()
        {
            CreateMap<Category, CategoryDto>();
            CreateMap<CategoryDto, Category>();
        }
    }
}