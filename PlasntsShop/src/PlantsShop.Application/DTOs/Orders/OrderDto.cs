using PlantsShop.Domain.Entities;

namespace PlantsShop.Application.DTOs.Orders
{
    public class OrderDto
    {
        public int Id { get; set; }
        public string UserId { get; set; } = default!;
        public string? UserEmail { get; set; }
        public List<OrderItemDto> Items { get; set; } = new();
        public decimal TotalAmount { get; set; }
        public OrderStatus Status { get; set; }
        public string StatusName => Status.ToString();
        public DateTime OrderDate { get; set; }
        public string? ShippingAddress { get; set; }
        public string? ContactPhone { get; set; }
        public string? Notes { get; set; }
    }
}
