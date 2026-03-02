namespace PlantsShop.Application.Interfaces
{
    public interface IEmailService
    {
        Task SendEmailConfirmationAsync(string toEmail, string userName, string confirmationLink);
        Task SendContactMessageAsync(string fromName, string fromEmail, string subject, string message);
        Task SendPasswordResetAsync(string toEmail, string userName, string resetLink);
        Task SendOrderStatusUpdateAsync(string toEmail, string userName, int orderId, string newStatus, decimal totalAmount);
    }
}
