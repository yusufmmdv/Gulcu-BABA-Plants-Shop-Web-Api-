namespace PlantsShop.Application.DTOs.Contact
{
    public class CreateContactMessageDto
    {
        public string Name { get; set; } = default!;
        public string Email { get; set; } = default!;
        public string Subject { get; set; } = default!;
        public string Message { get; set; } = default!;
    }
}
