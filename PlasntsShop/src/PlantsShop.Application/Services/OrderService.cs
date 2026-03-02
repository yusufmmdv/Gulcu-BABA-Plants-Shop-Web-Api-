using AutoMapper;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Logging;
using PlantsShop.Application.DTOs.Common;
using PlantsShop.Application.DTOs.Orders;
using PlantsShop.Application.Interfaces;
using PlantsShop.Domain.Entities;
using PlantsShop.Domain.Exceptions;
using PlantsShop.Domain.Identity;
using PlantsShop.Domain.Interfaces;

namespace PlantsShop.Application.Services
{
    public class OrderService
    {
        private readonly IOrderRepository _orderRepo;
        private readonly ICartRepository _cartRepo;
        private readonly IProductRepository _productRepo;
        private readonly IMapper _mapper;
        private readonly ILogger<OrderService> _logger;
        private readonly IEmailService _emailService;
        private readonly UserManager<ApplicationUser> _userManager;

        public OrderService(
            IOrderRepository orderRepo,
            ICartRepository cartRepo,
            IProductRepository productRepo,
            IMapper mapper,
            ILogger<OrderService> logger,
            IEmailService emailService,
            UserManager<ApplicationUser> userManager)
        {
            _orderRepo = orderRepo;
            _cartRepo = cartRepo;
            _productRepo = productRepo;
            _mapper = mapper;
            _logger = logger;
            _emailService = emailService;
            _userManager = userManager;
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

            _logger.LogInformation("Order #{OrderId} created for user {UserId}. Total: {Total:C}", createdOrder.Id, userId, createdOrder.TotalAmount);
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

        public async Task<PagedResult<OrderDto>> GetAllOrdersPagedAsync(int pageNumber, int pageSize, string? status = null, string? search = null)
        {
            var orders = await _orderRepo.GetAllAsync();
            var query = orders.AsQueryable();

            if (!string.IsNullOrWhiteSpace(status))
            {
                if (Enum.TryParse<OrderStatus>(status, true, out var parsedStatus))
                    query = query.Where(o => o.Status == parsedStatus);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                var q = search.ToLower();
                query = query.Where(o =>
                    (o.User != null && o.User.Email != null && o.User.Email.ToLower().Contains(q)) ||
                    o.Id.ToString().Contains(q));
            }

            var total = query.Count();
            var items = query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            return new PagedResult<OrderDto>
            {
                Items = _mapper.Map<IEnumerable<OrderDto>>(items),
                TotalCount = total,
                PageNumber = pageNumber,
                PageSize = pageSize
            };
        }

        public async Task<DashboardStatsDto> GetDashboardStatsAsync()
        {
            var orders = (await _orderRepo.GetAllAsync()).ToList();
            var products = (await _productRepo.GetAllAsync()).ToList();

            return new DashboardStatsDto
            {
                TotalOrders = orders.Count,
                TotalRevenue = orders.Sum(o => o.TotalAmount),
                PendingOrders = orders.Count(o => o.Status == OrderStatus.Pending),
                DeliveredOrders = orders.Count(o => o.Status == OrderStatus.Delivered),
                CancelledOrders = orders.Count(o => o.Status == OrderStatus.Cancelled),
                TotalProducts = products.Count,
                LowStockProducts = products.Count(p => p.Stock < 5),
                RecentOrders = _mapper.Map<List<OrderDto>>(orders.Take(5).ToList())
            };
        }

        public async Task<string> UpdateOrderStatusAsync(int id, UpdateOrderStatusDto dto)
        {
            var order = await _orderRepo.GetByIdAsync(id);
            if (order == null)
                throw new NotFoundException("Order", id);

            var oldStatus = order.Status;
            order.Status = dto.Status;
            await _orderRepo.UpdateAsync(order);

            _logger.LogInformation("Order #{OrderId} status changed: {OldStatus} ? {NewStatus}", id, oldStatus, dto.Status);

            // Send email notification to customer
            try
            {
                var user = await _userManager.FindByIdAsync(order.UserId);
                if (user != null && !string.IsNullOrWhiteSpace(user.Email))
                {
                    var userName = string.IsNullOrWhiteSpace(user.FirstName) ? user.Email : $"{user.FirstName} {user.LastName}".Trim();
                    await _emailService.SendOrderStatusUpdateAsync(user.Email, userName, order.Id, dto.Status.ToString(), order.TotalAmount);
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning("Failed to send order status email for order #{OrderId}: {Error}", id, ex.Message);
            }

            return order.UserId;
        }

        public async Task DeleteOrderAsync(int id)
        {
            var order = await _orderRepo.GetByIdAsync(id);
            if (order == null)
                throw new NotFoundException("Order", id);

            await _orderRepo.DeleteAsync(id);
            _logger.LogInformation("Order #{OrderId} deleted by admin", id);
        }
    }
}
