using FluentValidation;
using PlantsShop.Application.DTOs.Orders;

namespace PlantsShop.Application.Validators
{
    public class CreateOrderDtoValidator : AbstractValidator<CreateOrderDto>
    {
        public CreateOrderDtoValidator()
        {
            RuleFor(x => x.ShippingAddress)
                .NotEmpty().WithMessage("Shipping address is required")
                .MinimumLength(10).WithMessage("Shipping address must be at least 10 characters")
                .MaximumLength(200).WithMessage("Shipping address cannot exceed 200 characters");

            RuleFor(x => x.ContactPhone)
                .NotEmpty().WithMessage("Contact phone is required")
                .Matches(@"^\+?[0-9\s\-()]+$").WithMessage("Invalid phone format");

            RuleFor(x => x.Notes)
                .MaximumLength(500).WithMessage("Notes cannot exceed 500 characters");
        }
    }
}
