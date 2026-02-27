using FluentValidation;
using FluentValidation.AspNetCore;
using PlantsShop.Application.Services;
using PlantsShop.Application.Validators;
using PlantsShop.Domain.Interfaces;
using PlantsShop.Infrastructure.Repositories;
using Microsoft.EntityFrameworkCore;
using PlantsShop.Infrastructure.Data;
using AutoMapper;
using PlantsShop.Application.Mapping;
using Microsoft.AspNetCore.Identity;
using PlantsShop.Domain.Identity;
using PlantsShop.Application.Interfaces;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using PlantsShop.Infrastructure.Middleware;

var builder = WebApplication.CreateBuilder(args);

// ========================
// Controllers
// ========================
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
    });

// ========================
// CORS
// ========================
builder.Services.AddCors(options =>
{
    // Development: разрешить всё
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });

    // Production: только конкретные origins
    options.AddPolicy("Production", policy =>
    {
        policy.WithOrigins(
                "http://localhost:3000",      // React dev
                "http://localhost:4200",      // Angular dev
                "https://yourdomain.com"      // Production frontend
              )
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials();            // Для cookies/auth
    });
});

// ========================
// AutoMapper
// ========================
builder.Services.AddAutoMapper(typeof(ProductProfile), typeof(CartProfile), typeof(OrderProfile), typeof(WishlistProfile), typeof(ContactProfile), typeof(BlogProfile));

// ========================
// DbContext & Identity
// ========================
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
{
    options.Password.RequireDigit = true;
    options.Password.RequiredLength = 6;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequireUppercase = true;
    options.Password.RequireLowercase = true;
})
    .AddEntityFrameworkStores<AppDbContext>()
    .AddDefaultTokenProviders();

// ========================
// JWT Authentication
// ========================
var jwtKey = builder.Configuration["Jwt:Key"];
var jwtIssuer = builder.Configuration["Jwt:Issuer"];
var jwtAudience = builder.Configuration["Jwt:Audience"];

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtIssuer,
        ValidAudience = jwtAudience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey!))
    };
});

builder.Services.AddAuthorization();

// ========================
// Repositories
// ========================
builder.Services.AddScoped<IProductRepository, ProductRepository>();
builder.Services.AddScoped<ICategoryRepository, CategoryRepository>();
builder.Services.AddScoped<ICartRepository, CartRepository>();
builder.Services.AddScoped<IOrderRepository, OrderRepository>();
builder.Services.AddScoped<IWishlistRepository, WishlistRepository>();
builder.Services.AddScoped<IContactRepository, ContactRepository>();
builder.Services.AddScoped<IBlogRepository, BlogRepository>();

// ========================
// Services
// ========================
builder.Services.AddScoped<ProductService>();
builder.Services.AddScoped<CategoryService>();
builder.Services.AddScoped<CartService>();
builder.Services.AddScoped<OrderService>();
builder.Services.AddScoped<WishlistService>();
builder.Services.AddScoped<ContactService>();
builder.Services.AddScoped<BlogService>();
builder.Services.AddScoped<IAuthService, AuthService>();

// ========================
// FluentValidation
// ========================
builder.Services.AddFluentValidationAutoValidation();
builder.Services.AddValidatorsFromAssemblyContaining<ProductValidator>();

// ========================
// Health Checks
// ========================
builder.Services.AddHealthChecks()
    .AddDbContextCheck<AppDbContext>();

// ========================
// Swagger
// ========================
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.InferSecuritySchemes();
});

var app = builder.Build();

// ========================
// Seed Database
// ========================
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var context = services.GetRequiredService<AppDbContext>();
    var roleManager = services.GetRequiredService<RoleManager<IdentityRole>>();
    var userManager = services.GetRequiredService<UserManager<ApplicationUser>>();

    await context.Database.MigrateAsync();
    
    await DbInitializer.SeedRolesAsync(roleManager);
    await DbInitializer.SeedAdminUserAsync(userManager);
    await DbInitializer.SeedCategoriesAsync(context);
    await DbInitializer.SeedProductsAsync(context);
}

// ========================
// Middleware
// ========================
// CORS должен быть первым — до всего остального
var corsPolicy = app.Environment.IsDevelopment() ? "AllowAll" : "Production";
app.UseCors(corsPolicy);

app.UseMiddleware<ExceptionHandlingMiddleware>();

app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "PlantsShop API V1");
    c.RoutePrefix = string.Empty;
});

// HTTPS редирект только в Production
if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

app.UseStaticFiles();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapHealthChecks("/health");

app.Run();