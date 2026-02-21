using AutoMapper;
using PlantsShop.Application.DTOs.Cart;
using PlantsShop.Domain.Entities;
using PlantsShop.Domain.Exceptions;
using PlantsShop.Domain.Interfaces;

namespace PlantsShop.Application.Services
{
    public class CartService
    {
        private readonly ICartRepository _cartRepo;
        private readonly IProductRepository _productRepo;
        private readonly IMapper _mapper;

        public CartService(ICartRepository cartRepo, IProductRepository productRepo, IMapper mapper)
        {
            _cartRepo = cartRepo;
            _productRepo = productRepo;
            _mapper = mapper;
        }

        public async Task<CartDto> GetCartByUserIdAsync(string userId)
        {
            var cart = await _cartRepo.GetByUserIdAsync(userId);
            
            if (cart == null)
            {
                cart = new Cart { UserId = userId };
                cart = await _cartRepo.AddAsync(cart);
            }

            return _mapper.Map<CartDto>(cart);
        }

        public async Task<CartDto> AddToCartAsync(string userId, AddToCartDto dto)
        {
            var cart = await _cartRepo.GetByUserIdAsync(userId);
            if (cart == null)
            {
                cart = new Cart { UserId = userId };
                cart = await _cartRepo.AddAsync(cart);
            }

            var product = await _productRepo.GetByIdAsync(dto.ProductId);
            if (product == null)
                throw new NotFoundException("Product", dto.ProductId);

            if (!product.IsActive)
                throw new BusinessException("Product is not available");

            if (product.Stock < dto.Quantity)
                throw new BusinessException($"Insufficient stock. Available: {product.Stock}");

            var existingItem = await _cartRepo.GetCartItemAsync(cart.Id, dto.ProductId);
            
            if (existingItem != null)
            {
                existingItem.Quantity += dto.Quantity;
            }
            else
            {
                cart.Items.Add(new CartItem
                {
                    CartId = cart.Id,
                    ProductId = dto.ProductId,
                    Quantity = dto.Quantity,
                    PriceAtAdd = product.Price
                });
            }

            await _cartRepo.UpdateAsync(cart);
            return await GetCartByUserIdAsync(userId);
        }

        public async Task<CartDto> UpdateCartItemAsync(string userId, UpdateCartItemDto dto)
        {
            var cart = await _cartRepo.GetByUserIdAsync(userId);
            if (cart == null)
                throw new NotFoundException("Cart not found");

            var item = cart.Items.FirstOrDefault(i => i.ProductId == dto.ProductId);
            if (item == null)
                throw new NotFoundException("Item not found in cart");

            var product = await _productRepo.GetByIdAsync(dto.ProductId);
            if (product != null && product.Stock < dto.Quantity)
                throw new BusinessException($"Insufficient stock. Available: {product.Stock}");

            if (dto.Quantity <= 0)
            {
                cart.Items.Remove(item);
            }
            else
            {
                item.Quantity = dto.Quantity;
            }

            await _cartRepo.UpdateAsync(cart);
            return await GetCartByUserIdAsync(userId);
        }

        public async Task RemoveFromCartAsync(string userId, int productId)
        {
            var cart = await _cartRepo.GetByUserIdAsync(userId);
            if (cart == null)
                throw new NotFoundException("Cart not found");

            var item = cart.Items.FirstOrDefault(i => i.ProductId == productId);
            if (item != null)
            {
                cart.Items.Remove(item);
                await _cartRepo.UpdateAsync(cart);
            }
        }

        public async Task ClearCartAsync(string userId)
        {
            var cart = await _cartRepo.GetByUserIdAsync(userId);
            if (cart != null)
            {
                cart.Items.Clear();
                await _cartRepo.UpdateAsync(cart);
            }
        }
    }
}
