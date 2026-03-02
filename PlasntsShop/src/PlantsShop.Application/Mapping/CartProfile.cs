using AutoMapper;
using PlantsShop.Application.DTOs.Cart;
using PlantsShop.Domain.Entities;

namespace PlantsShop.Application.Mapping
{
    public class CartProfile : Profile
    {
        public CartProfile()
        {
            CreateMap<Cart, CartDto>();

            CreateMap<CartItem, CartItemDto>()
                .ForMember(dest => dest.ProductName, opt => opt.MapFrom(src => src.Product != null ? src.Product.Name : string.Empty))
                .ForMember(dest => dest.ProductImageUrl, opt => opt.MapFrom(src => src.Product != null ? src.Product.ImageUrl : null))
                .ForMember(dest => dest.Price, opt => opt.MapFrom(src => src.PriceAtAdd))
                .ForMember(dest => dest.ProductStock, opt => opt.MapFrom(src => src.Product != null ? src.Product.Stock : 0));
        }
    }
}
