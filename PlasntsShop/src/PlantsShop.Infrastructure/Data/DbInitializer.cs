using Microsoft.AspNetCore.Identity;
using PlantsShop.Domain.Entities;
using PlantsShop.Domain.Identity;

namespace PlantsShop.Infrastructure.Data
{
    public static class DbInitializer
    {
        public static async Task SeedRolesAsync(RoleManager<IdentityRole> roleManager)
        {
            if (!await roleManager.RoleExistsAsync("Admin"))
                await roleManager.CreateAsync(new IdentityRole("Admin"));

            if (!await roleManager.RoleExistsAsync("User"))
                await roleManager.CreateAsync(new IdentityRole("User"));
        }

        public static async Task SeedAdminUserAsync(UserManager<ApplicationUser> userManager)
        {
            var adminEmail = "admin@plantsshop.com";
            var adminUser = await userManager.FindByEmailAsync(adminEmail);

            if (adminUser == null)
            {
                adminUser = new ApplicationUser
                {
                    UserName = adminEmail,
                    Email = adminEmail,
                    EmailConfirmed = true,
                    FirstName = "Admin",
                    LastName = "User"
                };

                var result = await userManager.CreateAsync(adminUser, "Admin123!");
                if (result.Succeeded)
                {
                    await userManager.AddToRoleAsync(adminUser, "Admin");
                }
            }
        }

        public static async Task SeedCategoriesAsync(AppDbContext context)
        {
            if (context.Categories.Any())
                return;

            var categories = new List<Category>
            {
                new Category { Name = "Indoor Plants" },
                new Category { Name = "Outdoor Plants" },
                new Category { Name = "Succulents" },
                new Category { Name = "Flowering Plants" },
                new Category { Name = "Trees" },
                new Category { Name = "Herbs" }
            };

            context.Categories.AddRange(categories);
            await context.SaveChangesAsync();
        }

        public static async Task SeedProductsAsync(AppDbContext context)
        {
            var imageMap = new Dictionary<string, string>
            {
                { "Monstera Deliciosa",  "http://127.0.0.1:5500/assets/images/plant-1.jpg" },
                { "Snake Plant",         "http://127.0.0.1:5500/assets/images/plant-2.jpg" },
                { "Aloe Vera",           "http://127.0.0.1:5500/assets/images/plant-3.jpg" },
                { "Rose Bush",           "http://127.0.0.1:5500/assets/images/plant-4.jpg" },
                { "Basil Plant",         "http://127.0.0.1:5500/assets/images/plant-5.jpg" },
                { "Japanese Maple",      "http://127.0.0.1:5500/assets/images/plant-6.jpg" },
                { "Fiddle Leaf Fig",     "http://127.0.0.1:5500/assets/images/plant-7.jpg" },
                { "Lavender",            "http://127.0.0.1:5500/assets/images/plant-8.jpg" },
            };

            // Patch existing products that still have the old /images/... placeholder paths
            var existingProducts = context.Products
                .Where(p => p.ImageUrl != null && p.ImageUrl.StartsWith("/images/"))
                .ToList();

            if (existingProducts.Any())
            {
                foreach (var p in existingProducts)
                {
                    if (imageMap.TryGetValue(p.Name, out var url))
                        p.ImageUrl = url;
                }
                await context.SaveChangesAsync();
            }

            if (context.Products.Any())
                return;

            var categories = context.Categories.ToList();
            if (!categories.Any())
                return;

            var products = new List<Product>
            {
                new Product
                {
                    Name = "Monstera Deliciosa",
                    Description = "Beautiful tropical plant with split leaves. Perfect for indoor decoration.",
                    Price = 29.99m,
                    Stock = 50,
                    IsActive = true,
                    CategoryId = categories.First(c => c.Name == "Indoor Plants").Id,
                    ImageUrl = imageMap["Monstera Deliciosa"]
                },
                new Product
                {
                    Name = "Snake Plant",
                    Description = "Low maintenance plant, great for beginners. Purifies air.",
                    Price = 19.99m,
                    Stock = 75,
                    IsActive = true,
                    CategoryId = categories.First(c => c.Name == "Indoor Plants").Id,
                    ImageUrl = imageMap["Snake Plant"]
                },
                new Product
                {
                    Name = "Aloe Vera",
                    Description = "Medicinal succulent with healing properties.",
                    Price = 15.99m,
                    Stock = 60,
                    IsActive = true,
                    CategoryId = categories.First(c => c.Name == "Succulents").Id,
                    ImageUrl = imageMap["Aloe Vera"]
                },
                new Product
                {
                    Name = "Rose Bush",
                    Description = "Classic flowering plant for outdoor gardens.",
                    Price = 35.99m,
                    Stock = 30,
                    IsActive = true,
                    CategoryId = categories.First(c => c.Name == "Flowering Plants").Id,
                    ImageUrl = imageMap["Rose Bush"]
                },
                new Product
                {
                    Name = "Basil Plant",
                    Description = "Fresh herbs for your kitchen garden.",
                    Price = 9.99m,
                    Stock = 100,
                    IsActive = true,
                    CategoryId = categories.First(c => c.Name == "Herbs").Id,
                    ImageUrl = imageMap["Basil Plant"]
                },
                new Product
                {
                    Name = "Japanese Maple",
                    Description = "Ornamental tree with stunning red foliage.",
                    Price = 89.99m,
                    Stock = 15,
                    IsActive = true,
                    CategoryId = categories.First(c => c.Name == "Trees").Id,
                    ImageUrl = imageMap["Japanese Maple"]
                },
                new Product
                {
                    Name = "Fiddle Leaf Fig",
                    Description = "Trendy indoor tree with large glossy leaves.",
                    Price = 45.99m,
                    Stock = 40,
                    IsActive = true,
                    CategoryId = categories.First(c => c.Name == "Indoor Plants").Id,
                    ImageUrl = imageMap["Fiddle Leaf Fig"]
                },
                new Product
                {
                    Name = "Lavender",
                    Description = "Fragrant herb perfect for gardens and aromatherapy.",
                    Price = 12.99m,
                    Stock = 80,
                    IsActive = true,
                    CategoryId = categories.First(c => c.Name == "Herbs").Id,
                    ImageUrl = imageMap["Lavender"]
                }
            };

            context.Products.AddRange(products);
            await context.SaveChangesAsync();
        }
    }
}
