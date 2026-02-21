using FluentValidation;
using PlantsShop.Application.DTOs;

namespace PlantsShop.Application.Validators
{
    public class CategoryValidator : AbstractValidator<CategoryDto>
    {
        public CategoryValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Category name is required")
                .MinimumLength(2).WithMessage("Category name must be at least 2 characters")
                .MaximumLength(50).WithMessage("Category name cannot exceed 50 characters");
        }
    }
}
