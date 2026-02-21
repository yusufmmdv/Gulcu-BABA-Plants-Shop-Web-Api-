using PlantsShop.Domain.Entities;

namespace PlantsShop.Domain.Interfaces
{
    public interface IContactRepository
    {
        Task<ContactMessage> AddAsync(ContactMessage message);
        Task<IEnumerable<ContactMessage>> GetAllAsync();
        Task<ContactMessage?> GetByIdAsync(int id);
        Task MarkAsReadAsync(int id);
    }
}
