using PlantsShop.Domain.Identity;

namespace PlantsShop.Domain.Entities
{
    public class Order
    {
        public int Id { get; set; }
        public string UserId { get; set; } = default!;
        public ApplicationUser? User { get; set; }
        public List<OrderItem> Items { get; set; } = new();
        public decimal TotalAmount { get; set; }
        public OrderStatus Status { get; set; } = OrderStatus.Pending;
        public DateTime OrderDate { get; set; } = DateTime.UtcNow;
        public string? ShippingAddress { get; set; }
        public string? ContactPhone { get; set; }
        public string? Notes { get; set; }
    }
}
