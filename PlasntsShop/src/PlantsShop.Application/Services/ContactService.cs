using AutoMapper;
using PlantsShop.Application.DTOs.Contact;
using PlantsShop.Application.Interfaces;
using PlantsShop.Domain.Entities;
using PlantsShop.Domain.Interfaces;

namespace PlantsShop.Application.Services
{
    public class ContactService
    {
        private readonly IContactRepository _repo;
        private readonly IMapper _mapper;
        private readonly IEmailService _emailService;

        public ContactService(IContactRepository repo, IMapper mapper, IEmailService emailService)
        {
            _repo = repo;
            _mapper = mapper;
            _emailService = emailService;
        }

        public async Task<ContactMessageDto> CreateMessageAsync(CreateContactMessageDto dto)
        {
            var entity = _mapper.Map<ContactMessage>(dto);
            var created = await _repo.AddAsync(entity);

            await _emailService.SendContactMessageAsync(dto.Name, dto.Email, dto.Subject, dto.Message);

            return _mapper.Map<ContactMessageDto>(created);
        }

        public async Task<IEnumerable<ContactMessageDto>> GetAllMessagesAsync()
        {
            var messages = await _repo.GetAllAsync();
            return _mapper.Map<IEnumerable<ContactMessageDto>>(messages);
        }

        public async Task MarkAsReadAsync(int id)
        {
            await _repo.MarkAsReadAsync(id);
        }
    }
}
