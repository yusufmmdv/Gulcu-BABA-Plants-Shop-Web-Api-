using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using PlantsShop.Domain.Entities;
using PlantsShop.Domain.Interfaces;
using System.Security.Claims;

namespace PlantsShop.API.Hubs
{
    [Authorize]
    public class ChatHub : Hub
    {
        private readonly IChatRepository _chatRepo;

        public ChatHub(IChatRepository chatRepo)
        {
            _chatRepo = chatRepo;
        }

        public override async Task OnConnectedAsync()
        {
            var userId = Context.User?.FindFirstValue(ClaimTypes.NameIdentifier);
            if (userId == null)
            {
                Context.Abort();
                return;
            }

            if (Context.User?.IsInRole("Admin") == true)
            {
                await Groups.AddToGroupAsync(Context.ConnectionId, "Admins");
            }
            else
            {
                await Groups.AddToGroupAsync(Context.ConnectionId, $"user-chat-{userId}");

                // Send message history to the user
                var history = await _chatRepo.GetConversationAsync(userId);
                await Clients.Caller.SendAsync("LoadHistory", history.Select(m => new
                {
                    m.Id,
                    m.Message,
                    m.IsFromAdmin,
                    m.SentAt,
                    m.UserEmail
                }));

                await _chatRepo.MarkAsReadAsync(userId);
            }

            await base.OnConnectedAsync();
        }

        // User sends a message to admin
        public async Task SendMessageToAdmin(string message)
        {
            var userId = Context.User?.FindFirstValue(ClaimTypes.NameIdentifier);
            var userEmail = Context.User?.FindFirstValue(ClaimTypes.Email)
                         ?? Context.User?.Identity?.Name
                         ?? "unknown";

            if (userId == null || string.IsNullOrWhiteSpace(message)) return;

            var chatMsg = await _chatRepo.AddAsync(new ChatMessage
            {
                UserId = userId,
                UserEmail = userEmail,
                Message = message.Trim(),
                IsFromAdmin = false,
                SentAt = DateTime.UtcNow
            });

            var payload = new { chatMsg.Id, chatMsg.Message, chatMsg.IsFromAdmin, chatMsg.SentAt, chatMsg.UserEmail, UserId = userId };

            // Echo back to the user
            await Clients.Group($"user-chat-{userId}").SendAsync("ReceiveMessage", payload);

            // Notify all admins
            await Clients.Group("Admins").SendAsync("ReceiveUserMessage", payload);
        }

        // Admin replies to a specific user
        public async Task ReplyToUser(string targetUserId, string message)
        {
            if (Context.User?.IsInRole("Admin") != true) return;
            if (string.IsNullOrWhiteSpace(message)) return;

            var adminEmail = Context.User?.FindFirstValue(ClaimTypes.Email)
                          ?? Context.User?.Identity?.Name
                          ?? "Admin";

            var chatMsg = await _chatRepo.AddAsync(new ChatMessage
            {
                UserId = targetUserId,
                UserEmail = adminEmail,
                Message = message.Trim(),
                IsFromAdmin = true,
                SentAt = DateTime.UtcNow,
                IsRead = false
            });

            var payload = new { chatMsg.Id, chatMsg.Message, chatMsg.IsFromAdmin, chatMsg.SentAt, chatMsg.UserEmail, UserId = targetUserId };

            // Send to the user
            await Clients.Group($"user-chat-{targetUserId}").SendAsync("ReceiveMessage", payload);

            // Echo to all admins
            await Clients.Group("Admins").SendAsync("ReceiveUserMessage", payload);
        }

        // Admin opens a conversation — load history for that user
        public async Task LoadUserHistory(string targetUserId)
        {
            if (Context.User?.IsInRole("Admin") != true) return;

            var history = await _chatRepo.GetConversationAsync(targetUserId);
            var userEmail = history.FirstOrDefault(m => !m.IsFromAdmin)?.UserEmail ?? targetUserId;

            await Clients.Caller.SendAsync("LoadUserHistory", new
            {
                UserId = targetUserId,
                UserEmail = userEmail,
                Messages = history.Select(m => new
                {
                    m.Id,
                    m.Message,
                    m.IsFromAdmin,
                    m.SentAt,
                    m.UserEmail
                })
            });

            await _chatRepo.MarkAsReadAsync(targetUserId);
        }

        // Admin loads list of all user conversations
        public async Task LoadConversationList()
        {
            if (Context.User?.IsInRole("Admin") != true) return;

            var userIds = await _chatRepo.GetConversationUserIdsAsync();
            var list = new List<object>();

            foreach (var uid in userIds)
            {
                var messages = await _chatRepo.GetConversationAsync(uid);
                var last = messages.LastOrDefault();
                var userEmail = messages.FirstOrDefault(m => !m.IsFromAdmin)?.UserEmail ?? uid;
                var unread = await _chatRepo.GetUnreadCountAsync(uid);
                list.Add(new
                {
                    UserId = uid,
                    UserEmail = userEmail,
                    LastMessage = last?.Message ?? "",
                    LastSentAt = last?.SentAt,
                    UnreadCount = unread
                });
            }

            await Clients.Caller.SendAsync("LoadConversationList", list);
        }
    }
}
