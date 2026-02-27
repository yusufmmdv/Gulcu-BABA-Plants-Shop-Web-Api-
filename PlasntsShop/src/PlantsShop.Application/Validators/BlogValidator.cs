using FluentValidation;
using PlantsShop.Application.DTOs.Blog;

namespace PlantsShop.Application.Validators
{
    public class CreateBlogDtoValidator : AbstractValidator<CreateBlogDto>
    {
        public CreateBlogDtoValidator()
        {
            RuleFor(x => x.Title)
                .NotEmpty().WithMessage("Title is required")
                .MaximumLength(200).WithMessage("Title cannot exceed 200 characters");

            RuleFor(x => x.Content)
                .NotEmpty().WithMessage("Content is required")
                .MinimumLength(50).WithMessage("Content must be at least 50 characters");

            RuleFor(x => x.Excerpt)
                .MaximumLength(500).WithMessage("Excerpt cannot exceed 500 characters");

            RuleFor(x => x.ImageUrl)
                .Must(BeAValidUrl).When(x => !string.IsNullOrEmpty(x.ImageUrl))
                .WithMessage("Image URL must be a valid URL");

            RuleFor(x => x.Author)
                .MaximumLength(100).WithMessage("Author name cannot exceed 100 characters");

            RuleFor(x => x.Tags)
                .MaximumLength(200).WithMessage("Tags cannot exceed 200 characters");
        }

        private bool BeAValidUrl(string? url)
        {
            if (string.IsNullOrWhiteSpace(url))
                return true;

            // Accept absolute URLs (http/https) and relative paths (/uploads/...)
            if (url.StartsWith("/") || url.StartsWith("./"))
                return true;

            return Uri.TryCreate(url, UriKind.Absolute, out var uriResult)
                && (uriResult.Scheme == Uri.UriSchemeHttp || uriResult.Scheme == Uri.UriSchemeHttps);
        }
    }

    public class UpdateBlogDtoValidator : AbstractValidator<UpdateBlogDto>
    {
        public UpdateBlogDtoValidator()
        {
            RuleFor(x => x.Title)
                .NotEmpty().WithMessage("Title is required")
                .MaximumLength(200).WithMessage("Title cannot exceed 200 characters");

            RuleFor(x => x.Content)
                .NotEmpty().WithMessage("Content is required")
                .MinimumLength(50).WithMessage("Content must be at least 50 characters");

            RuleFor(x => x.Excerpt)
                .MaximumLength(500).WithMessage("Excerpt cannot exceed 500 characters");

            RuleFor(x => x.ImageUrl)
                .Must(BeAValidUrl).When(x => !string.IsNullOrEmpty(x.ImageUrl))
                .WithMessage("Image URL must be a valid URL");

            RuleFor(x => x.Author)
                .MaximumLength(100).WithMessage("Author name cannot exceed 100 characters");

            RuleFor(x => x.Tags)
                .MaximumLength(200).WithMessage("Tags cannot exceed 200 characters");
        }

        private bool BeAValidUrl(string? url)
        {
            if (string.IsNullOrWhiteSpace(url))
                return true;

            // Accept absolute URLs (http/https) and relative paths (/uploads/...)
            if (url.StartsWith("/") || url.StartsWith("./"))
                return true;

            return Uri.TryCreate(url, UriKind.Absolute, out var uriResult)
                && (uriResult.Scheme == Uri.UriSchemeHttp || uriResult.Scheme == Uri.UriSchemeHttps);
        }
    }
}
