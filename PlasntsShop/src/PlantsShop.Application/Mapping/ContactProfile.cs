using AutoMapper;
using PlantsShop.Application.DTOs.Contact;
using PlantsShop.Domain.Entities;

namespace PlantsShop.Application.Mapping
{
    public class ContactProfile : Profile
    {
        public ContactProfile()
        {
            CreateMap<ContactMessage, ContactMessageDto>();
            CreateMap<CreateContactMessageDto, ContactMessage>();
        }
    }
}
