using AutoMapper;
using PlantsShop.Application.DTOs.Orders;
using PlantsShop.Domain.Entities;
using PlantsShop.Domain.Exceptions;
using PlantsShop.Domain.Interfaces;

namespace PlantsShop.Application.Services
{
    public class OrderService
    {
        private readonly IOrderRepository _orderRepo;
        private readonly ICartRepository _cartRepo;
        private readonly IProductRepository _productRepo;
        private readonly IMapper _mapper;

        public OrderService(
            IOrderRepository orderRepo, 
            ICartRepository cartRepo, 
            IProductRepository productRepo,
            IMapper mapper)
        {
            _orderRepo = orderRepo;
            _cartRepo = cartRepo;
            _productRepo = productRepo;
            _mapper = mapper;
        }

        public async Task<OrderDto> CreateOrderFromCartAsync(string userId, CreateOrderDto dto)
        {
            var cart = await _cartRepo.GetByUserIdAsync(userId);
            if (cart == null || !cart.Items.Any())
                throw new BusinessException("Cart is empty");

            foreach (var cartItem in cart.Items)
            {
                var product = await _productRepo.GetByIdAsync(cartItem.ProductId);
                if (product == null)
                    throw new NotFoundException("Product", cartItem.ProductId);

                if (product.Stock < cartItem.Quantity)
                    throw new BusinessException($"Insufficient stock for {product.Name}. Available: {product.Stock}");
            }

            var order = new Order
            {
                UserId = userId,
                ShippingAddress = dto.ShippingAddress,
                ContactPhone = dto.ContactPhone,
                Notes = dto.Notes,
                Status = OrderStatus.Pending,
                OrderDate = DateTime.UtcNow
            };

            foreach (var cartItem in cart.Items)
            {
                var product = await _productRepo.GetByIdAsync(cartItem.ProductId);
                if (product != null)
                {
                    order.Items.Add(new OrderItem
                    {
                        ProductId = cartItem.ProductId,
                        Quantity = cartItem.Quantity,
                        UnitPrice = product.Price,
                        TotalPrice = product.Price * cartItem.Quantity
                    });

                    product.Stock -= cartItem.Quantity;
                    await _productRepo.UpdateAsync(product);
                }
            }

            order.TotalAmount = order.Items.Sum(i => i.TotalPrice);
            var createdOrder = await _orderRepo.AddAsync(order);

            cart.Items.Clear();
            await _cartRepo.UpdateAsync(cart);

            return _mapper.Map<OrderDto>(createdOrder);
        }

        public async Task<IEnumerable<OrderDto>> GetAllOrdersAsync()
        {
            var orders = await _orderRepo.GetAllAsync();
            return _mapper.Map<IEnumerable<OrderDto>>(orders);
        }

        public async Task<IEnumerable<OrderDto>> GetUserOrdersAsync(string userId)
        {
            var orders = await _orderRepo.GetByUserIdAsync(userId);
            return _mapper.Map<IEnumerable<OrderDto>>(orders);
        }

        public async Task<OrderDto> GetOrderByIdAsync(int id)
        {
            var order = await _orderRepo.GetByIdAsync(id);
            if (order == null)
                throw new NotFoundException("Order", id);

            return _mapper.Map<OrderDto>(order);
        }

        public async Task<string> UpdateOrderStatusAsync(int id, UpdateOrderStatusDto dto)
        {
            var order = await _orderRepo.GetByIdAsync(id);
            if (order == null)
                throw new NotFoundException("Order", id);

            order.Status = dto.Status;
            await _orderRepo.UpdateAsync(order);
            return order.UserId;
        }
    }
}
