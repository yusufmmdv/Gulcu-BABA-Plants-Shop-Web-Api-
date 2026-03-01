using PlantsShop.Application.DTOs;
using PlantsShop.Domain.Entities;
using PlantsShop.Domain.Interfaces;

namespace PlantsShop.Application.Services
{
    public class ProductReviewService
    {
        private readonly IProductReviewRepository _repo;

        public ProductReviewService(IProductReviewRepository repo)
        {
            _repo = repo;
        }

        public async Task<IEnumerable<ProductReviewDto>> GetByProductIdAsync(int productId)
        {
            var reviews = await _repo.GetByProductIdAsync(productId);
            return reviews.Select(r => new ProductReviewDto
            {
                Id = r.Id,
                ProductId = r.ProductId,
                UserId = r.UserId,
                UserName = r.UserName,
                Rating = r.Rating,
                Comment = r.Comment,
                CreatedAt = r.CreatedAt
            });
        }

        public async Task<ProductReviewDto> AddAsync(CreateProductReviewDto dto, string userId, string userName)
        {
            if (dto.Rating < 1 || dto.Rating > 5)
                throw new ArgumentException("Rating must be between 1 and 5.");

            if (string.IsNullOrWhiteSpace(dto.Comment) || dto.Comment.Trim().Length < 3)
                throw new ArgumentException("Comment must be at least 3 characters.");

            if (await _repo.HasUserReviewedAsync(dto.ProductId, userId))
                throw new InvalidOperationException("You have already reviewed this product.");

            var review = new ProductReview
            {
                ProductId = dto.ProductId,
                UserId = userId,
                UserName = userName,
                Rating = dto.Rating,
                Comment = dto.Comment.Trim(),
                CreatedAt = DateTime.UtcNow
            };

            var created = await _repo.AddAsync(review);
            return new ProductReviewDto
            {
                Id = created.Id,
                ProductId = created.ProductId,
                UserId = created.UserId,
                UserName = created.UserName,
                Rating = created.Rating,
                Comment = created.Comment,
                CreatedAt = created.CreatedAt
            };
        }

        public async Task DeleteAsync(int reviewId, string userId, bool isAdmin)
        {
            var review = await _repo.GetByIdAsync(reviewId);
            if (review == null) throw new KeyNotFoundException("Review not found.");
            if (!isAdmin && review.UserId != userId)
                throw new UnauthorizedAccessException("You can only delete your own reviews.");

            await _repo.DeleteAsync(reviewId);
        }
    }
}
