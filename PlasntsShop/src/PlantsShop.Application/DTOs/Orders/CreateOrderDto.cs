namespace PlantsShop.Application.DTOs.Orders
{
    public class CreateOrderDto
    {
        public string ShippingAddress { get; set; } = default!;
        public string ContactPhone { get; set; } = default!;
        public string? Notes { get; set; }
    }
}
