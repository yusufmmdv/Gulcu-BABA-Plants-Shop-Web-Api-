namespace PlantsShop.Domain.Entities
{
    public class SiteSettings
    {
        public int Id { get; set; }

        // General
        public string Currency { get; set; } = "USD";
        public string? LogoUrl { get; set; }

        // Hero slides stored as JSON array
        public string HeroSlidesJson { get; set; } = "[]";

        // Shipping
        public decimal FlatRateShipping { get; set; } = 8.00m;
        public decimal FreeShippingThreshold { get; set; } = 50.00m;

        // Contact
        public string ContactAddress { get; set; } = "123 Botanical Lane, Portland, OR 97205";
        public string ContactPhone { get; set; } = "(503) 555-0142";
        public string ContactEmail1 { get; set; } = "hello@gulcubaba.com";
        public string ContactEmail2 { get; set; } = "support@gulcubaba.com";
        public string ContactHours { get; set; } = "Monday - Saturday: 9am - 6pm";

        // Page Banners
        public string BannerHomeTitle { get; set; } = "Bring Nature Into Your Home";
        public string BannerHomeSubtitle { get; set; } = "Discover our curated collection of premium indoor plants";
        public string BannerProductsTitle { get; set; } = "All Plants";
        public string BannerProductsSubtitle { get; set; } = "Discover our full collection of hand-picked indoor plants";
        public string BannerBlogTitle { get; set; } = "The Gulcu baba Journal";
        public string BannerBlogSubtitle { get; set; } = "Plant care tips, styling ideas, and green inspiration";
        public string BannerContactTitle { get; set; } = "Get in Touch";
        public string BannerContactSubtitle { get; set; } = "Have a question? We'd love to hear from you.";
        public string BannerProfileTitle { get; set; } = "My Account";
        public string BannerProfileSubtitle { get; set; } = "Manage your profile, orders, and preferences";
        public string BannerWishlistTitle { get; set; } = "Your Wishlist";
        public string BannerWishlistSubtitle { get; set; } = "Plants you love, saved for later";
        public string BannerCartTitle { get; set; } = "Your Cart";
        public string BannerCartSubtitle { get; set; } = "Review your items before checkout";

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    }
}
