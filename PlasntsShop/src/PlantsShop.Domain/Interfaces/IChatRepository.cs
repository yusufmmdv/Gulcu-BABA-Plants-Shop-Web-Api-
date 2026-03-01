using PlantsShop.Domain.Entities;

namespace PlantsShop.Domain.Interfaces
{
    public interface IChatRepository
    {
        Task<IEnumerable<ChatMessage>> GetConversationAsync(string userId, int limit = 50);
        Task<IEnumerable<string>> GetConversationUserIdsAsync();
        Task<ChatMessage> AddAsync(ChatMessage message);
        Task MarkAsReadAsync(string userId);
        Task<int> GetUnreadCountAsync(string userId);
    }
}
