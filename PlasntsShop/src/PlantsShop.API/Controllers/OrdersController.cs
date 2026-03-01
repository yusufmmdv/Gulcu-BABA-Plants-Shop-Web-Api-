using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using PlantsShop.API.Hubs;
using PlantsShop.Application.DTOs.Orders;
using PlantsShop.Application.Services;
using System.Security.Claims;

namespace PlantsShop.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class OrdersController : ControllerBase
    {
        private readonly OrderService _service;
        private readonly IHubContext<OrderHub> _hubContext;

        public OrdersController(OrderService service, IHubContext<OrderHub> hubContext)
        {
            _service = service;
            _hubContext = hubContext;
        }

        private string GetUserId() => User.FindFirstValue(ClaimTypes.NameIdentifier)!;

        [HttpPost]
        public async Task<IActionResult> CreateOrder(CreateOrderDto dto)
        {
            var order = await _service.CreateOrderFromCartAsync(GetUserId(), dto);
            return CreatedAtAction(nameof(GetOrderById), new { id = order.Id }, order);
        }

        [HttpGet]
        public async Task<IActionResult> GetMyOrders()
        {
            var orders = await _service.GetUserOrdersAsync(GetUserId());
            return Ok(orders);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrderById(int id)
        {
            var order = await _service.GetOrderByIdAsync(id);
            
            if (!User.IsInRole("Admin") && order.UserId != GetUserId())
                return Forbid();

            return Ok(order);
        }

        [HttpGet("all")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllOrders()
        {
            var orders = await _service.GetAllOrdersAsync();
            return Ok(orders);
        }

        [HttpPatch("{id}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateOrderStatus(int id, UpdateOrderStatusDto dto)
        {
            var userId = await _service.UpdateOrderStatusAsync(id, dto);
            var statusName = dto.Status.ToString();

            await _hubContext.Clients.Group($"user-{userId}")
                .SendAsync("OrderStatusUpdated", new { orderId = id, status = statusName });

            await _hubContext.Clients.Group("Admins")
                .SendAsync("AdminOrderUpdated", new { orderId = id, status = statusName });

            return NoContent();
        }
    }
}
