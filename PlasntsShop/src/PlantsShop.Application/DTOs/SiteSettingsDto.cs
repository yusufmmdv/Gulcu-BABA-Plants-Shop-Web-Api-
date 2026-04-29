namespace PlantsShop.Application.DTOs
{
    public class SiteSettingsDto
    {
        public string Currency { get; set; } = "USD";
        public string? LogoUrl { get; set; }
        public string HeroSlidesJson { get; set; } = "[]";
        public decimal FlatRateShipping { get; set; } = 8.00m;
        public decimal FreeShippingThreshold { get; set; } = 50.00m;
        public string ContactAddress { get; set; } = "";
        public string ContactPhone { get; set; } = "";
        public string ContactEmail1 { get; set; } = "";
        public string ContactEmail2 { get; set; } = "";
        public string ContactHours { get; set; } = "";
        public string BannerHomeTitle { get; set; } = "";
        public string BannerHomeSubtitle { get; set; } = "";
        public string BannerProductsTitle { get; set; } = "";
        public string BannerProductsSubtitle { get; set; } = "";
        public string BannerBlogTitle { get; set; } = "";
        public string BannerBlogSubtitle { get; set; } = "";
        public string BannerContactTitle { get; set; } = "";
        public string BannerContactSubtitle { get; set; } = "";
        public string BannerProfileTitle { get; set; } = "";
        public string BannerProfileSubtitle { get; set; } = "";
        public string BannerWishlistTitle { get; set; } = "";
        public string BannerWishlistSubtitle { get; set; } = "";
        public string BannerCartTitle { get; set; } = "";
        public string BannerCartSubtitle { get; set; } = "";
        public DateTime UpdatedAt { get; set; }
    }
}
