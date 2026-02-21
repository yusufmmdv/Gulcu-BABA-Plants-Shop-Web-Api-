using AutoMapper;
using PlantsShop.Application.DTOs.Wishlist;
using PlantsShop.Domain.Entities;
using PlantsShop.Domain.Exceptions;
using PlantsShop.Domain.Interfaces;

namespace PlantsShop.Application.Services
{
    public class WishlistService
    {
        private readonly IWishlistRepository _wishlistRepo;
        private readonly IProductRepository _productRepo;
        private readonly IMapper _mapper;

        public WishlistService(IWishlistRepository wishlistRepo, IProductRepository productRepo, IMapper mapper)
        {
            _wishlistRepo = wishlistRepo;
            _productRepo = productRepo;
            _mapper = mapper;
        }

        public async Task<WishlistDto> GetWishlistByUserIdAsync(string userId)
        {
            var wishlist = await _wishlistRepo.GetByUserIdAsync(userId);
            
            if (wishlist == null)
            {
                wishlist = new Wishlist { UserId = userId };
                wishlist = await _wishlistRepo.AddAsync(wishlist);
            }

            return _mapper.Map<WishlistDto>(wishlist);
        }

        public async Task<WishlistDto> AddToWishlistAsync(string userId, int productId)
        {
            var wishlist = await _wishlistRepo.GetByUserIdAsync(userId);
            if (wishlist == null)
            {
                wishlist = new Wishlist { UserId = userId };
                wishlist = await _wishlistRepo.AddAsync(wishlist);
            }

            var product = await _productRepo.GetByIdAsync(productId);
            if (product == null)
                throw new NotFoundException("Product", productId);

            var existingItem = await _wishlistRepo.GetWishlistItemAsync(wishlist.Id, productId);
            if (existingItem != null)
                throw new BusinessException("Product is already in wishlist");

            wishlist.Items.Add(new WishlistItem
            {
                WishlistId = wishlist.Id,
                ProductId = productId,
                AddedAt = DateTime.UtcNow
            });

            await _wishlistRepo.UpdateAsync(wishlist);
            return await GetWishlistByUserIdAsync(userId);
        }

        public async Task RemoveFromWishlistAsync(string userId, int productId)
        {
            var wishlist = await _wishlistRepo.GetByUserIdAsync(userId);
            if (wishlist == null)
                throw new NotFoundException("Wishlist not found");

            var item = wishlist.Items.FirstOrDefault(i => i.ProductId == productId);
            if (item != null)
            {
                wishlist.Items.Remove(item);
                await _wishlistRepo.UpdateAsync(wishlist);
            }
        }

        public async Task ClearWishlistAsync(string userId)
        {
            var wishlist = await _wishlistRepo.GetByUserIdAsync(userId);
            if (wishlist != null)
            {
                wishlist.Items.Clear();
                await _wishlistRepo.UpdateAsync(wishlist);
            }
        }
    }
}
