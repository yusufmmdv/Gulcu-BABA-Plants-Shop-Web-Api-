using PlantsShop.Domain.Entities;

namespace PlantsShop.Application.DTOs.Orders
{
    public class UpdateOrderStatusDto
    {
        public OrderStatus Status { get; set; }
    }
}
