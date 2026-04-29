using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using PlantsShop.Domain.Entities;
using PlantsShop.Domain.Identity;

namespace PlantsShop.Infrastructure.Data
{
    public class AppDbContext : IdentityDbContext<ApplicationUser>
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Product>(entity =>
            {
                entity.Property(p => p.Price)
                      .HasColumnType("decimal(18,4)");
                
                entity.HasOne(p => p.Category)
                      .WithMany(c => c.Products)
                      .HasForeignKey(p => p.CategoryId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<CartItem>(entity =>
            {
                entity.Property(ci => ci.PriceAtAdd)
                      .HasColumnType("decimal(18,4)");
            });

            modelBuilder.Entity<OrderItem>(entity =>
            {
                entity.Property(oi => oi.UnitPrice)
                      .HasColumnType("decimal(18,4)");
                
                entity.Property(oi => oi.TotalPrice)
                      .HasColumnType("decimal(18,4)");
            });

            modelBuilder.Entity<Order>(entity =>
            {
                entity.Property(o => o.TotalAmount)
                      .HasColumnType("decimal(18,4)");
            });

            modelBuilder.Entity<SiteSettings>(entity =>
            {
                entity.Property(s => s.FlatRateShipping)
                      .HasColumnType("decimal(18,4)");
                entity.Property(s => s.FreeShippingThreshold)
                      .HasColumnType("decimal(18,4)");
            });

            modelBuilder.Entity<ProductReview>(entity =>
            {
                entity.HasOne(r => r.Product)
                      .WithMany()
                      .HasForeignKey(r => r.ProductId)
                      .OnDelete(DeleteBehavior.Cascade);
            });
        }

        public DbSet<Product> Products => Set<Product>();
        public DbSet<Category> Categories => Set<Category>();
        public DbSet<Cart> Carts => Set<Cart>();
        public DbSet<CartItem> CartItems => Set<CartItem>();
        public DbSet<Order> Orders => Set<Order>();
        public DbSet<OrderItem> OrderItems => Set<OrderItem>();
        public DbSet<Wishlist> Wishlists => Set<Wishlist>();
        public DbSet<WishlistItem> WishlistItems => Set<WishlistItem>();
        public DbSet<ContactMessage> ContactMessages => Set<ContactMessage>();
        public DbSet<Blog> Blogs => Set<Blog>();
        public DbSet<ProductReview> ProductReviews => Set<ProductReview>();
        public DbSet<ChatMessage> ChatMessages => Set<ChatMessage>();
        public DbSet<Banner> Banners => Set<Banner>();
        public DbSet<SiteSettings> SiteSettings => Set<SiteSettings>();
    }
}