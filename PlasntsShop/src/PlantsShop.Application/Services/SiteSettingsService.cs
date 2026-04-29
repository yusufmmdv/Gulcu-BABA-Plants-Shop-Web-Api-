using PlantsShop.Application.DTOs;
using PlantsShop.Domain.Entities;
using PlantsShop.Domain.Interfaces;

namespace PlantsShop.Application.Services
{
    public class SiteSettingsService
    {
        private readonly ISiteSettingsRepository _repo;

        public SiteSettingsService(ISiteSettingsRepository repo)
        {
            _repo = repo;
        }

        public async Task<SiteSettingsDto> GetAsync()
        {
            var s = await _repo.GetAsync();
            return ToDto(s);
        }

        public async Task<SiteSettingsDto> SaveAsync(SiteSettingsDto dto)
        {
            var entity = new SiteSettings
            {
                Currency               = dto.Currency ?? "USD",
                HeroSlidesJson         = string.IsNullOrEmpty(dto.HeroSlidesJson) ? "[]" : dto.HeroSlidesJson,
                FlatRateShipping       = dto.FlatRateShipping,
                FreeShippingThreshold  = dto.FreeShippingThreshold,
                ContactAddress         = dto.ContactAddress ?? "",
                ContactPhone           = dto.ContactPhone ?? "",
                ContactEmail1          = dto.ContactEmail1 ?? "",
                ContactEmail2          = dto.ContactEmail2 ?? "",
                ContactHours           = dto.ContactHours ?? "",
                BannerHomeTitle        = dto.BannerHomeTitle ?? "",
                BannerHomeSubtitle     = dto.BannerHomeSubtitle ?? "",
                BannerProductsTitle    = dto.BannerProductsTitle ?? "",
                BannerProductsSubtitle = dto.BannerProductsSubtitle ?? "",
                BannerBlogTitle        = dto.BannerBlogTitle ?? "",
                BannerBlogSubtitle     = dto.BannerBlogSubtitle ?? "",
                BannerContactTitle     = dto.BannerContactTitle ?? "",
                BannerContactSubtitle  = dto.BannerContactSubtitle ?? "",
                BannerProfileTitle     = dto.BannerProfileTitle ?? "",
                BannerProfileSubtitle  = dto.BannerProfileSubtitle ?? "",
                BannerWishlistTitle    = dto.BannerWishlistTitle ?? "",
                BannerWishlistSubtitle = dto.BannerWishlistSubtitle ?? "",
                BannerCartTitle        = dto.BannerCartTitle ?? "",
                BannerCartSubtitle     = dto.BannerCartSubtitle ?? "",
                LogoUrl                = dto.LogoUrl ?? "",
            };

            var saved = await _repo.SaveAsync(entity);
            return ToDto(saved);
        }

        private static SiteSettingsDto ToDto(SiteSettings s) => new()
        {
            Currency               = s.Currency,
            HeroSlidesJson         = s.HeroSlidesJson ?? "[]",
            FlatRateShipping       = s.FlatRateShipping,
            FreeShippingThreshold  = s.FreeShippingThreshold,
            ContactAddress         = s.ContactAddress,
            ContactPhone           = s.ContactPhone,
            ContactEmail1          = s.ContactEmail1,
            ContactEmail2          = s.ContactEmail2,
            ContactHours           = s.ContactHours,
            BannerHomeTitle        = s.BannerHomeTitle,
            BannerHomeSubtitle     = s.BannerHomeSubtitle,
            BannerProductsTitle    = s.BannerProductsTitle,
            BannerProductsSubtitle = s.BannerProductsSubtitle,
            BannerBlogTitle        = s.BannerBlogTitle,
            BannerBlogSubtitle     = s.BannerBlogSubtitle,
            BannerContactTitle     = s.BannerContactTitle,
            BannerContactSubtitle  = s.BannerContactSubtitle,
            BannerProfileTitle     = s.BannerProfileTitle,
            BannerProfileSubtitle  = s.BannerProfileSubtitle,
            BannerWishlistTitle    = s.BannerWishlistTitle,
            BannerWishlistSubtitle = s.BannerWishlistSubtitle,
            BannerCartTitle        = s.BannerCartTitle,
            BannerCartSubtitle     = s.BannerCartSubtitle,
            LogoUrl                = s.LogoUrl,
            UpdatedAt              = s.UpdatedAt,
        };
    }
}
