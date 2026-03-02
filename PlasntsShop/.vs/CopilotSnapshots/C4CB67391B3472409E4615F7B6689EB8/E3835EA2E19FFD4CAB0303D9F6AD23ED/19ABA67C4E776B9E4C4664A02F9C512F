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
using PlantsShop.Infrastructure.Services;
using PlantsShop.API.Hubs;
using Serilog;
using Microsoft.AspNetCore.RateLimiting;
using System.Threading.RateLimiting;
using Microsoft.OpenApi.Models;

// ========================
// Serilog bootstrap logger
// ========================
Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .CreateBootstrapLogger();

try
{
    Log.Information("Starting PlantsShop API...");

    var builder = WebApplication.CreateBuilder(args);

    // ========================
    // Serilog from appsettings
    // ========================
    builder.Host.UseSerilog((ctx, lc) =>
        lc.ReadFrom.Configuration(ctx.Configuration));

    // ========================
    // Controllers
    // ========================
    builder.Services.AddControllers()
        .AddJsonOptions(options =>
        {
            options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
        });

    builder.Services.AddMemoryCache();

    // ========================
    // CORS
    // ========================
    builder.Services.AddCors(options =>
    {
        options.AddPolicy("AllowAll", policy =>
        {
            policy.WithOrigins(
                    "http://localhost:5500",
                    "http://127.0.0.1:5500",
                    "http://localhost:3000",
                    "http://localhost:4200",
                    "null"
                  )
                  .AllowAnyMethod()
                  .AllowAnyHeader()
                  .AllowCredentials();
        });

        options.AddPolicy("Production", policy =>
        {
            policy.WithOrigins(
                    "http://localhost:3000",
                    "http://localhost:4200",
                    "https://yourdomain.com"
                  )
                  .AllowAnyMethod()
                  .AllowAnyHeader()
                  .AllowCredentials();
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

        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var accessToken = context.Request.Query["access_token"];
                var path = context.HttpContext.Request.Path;
                if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs"))
                    context.Token = accessToken;
                return Task.CompletedTask;
            }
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
    builder.Services.AddScoped<IProductReviewRepository, ProductReviewRepository>();
    builder.Services.AddScoped<IChatRepository, ChatRepository>();
    builder.Services.AddScoped<IBannerRepository, BannerRepository>();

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
    builder.Services.AddScoped<ProductReviewService>();
    builder.Services.AddScoped<BannerService>();
    builder.Services.AddScoped<IAuthService, AuthService>();
    builder.Services.AddScoped<IEmailService, EmailService>();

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
    // Rate Limiting
    // ========================
    builder.Services.AddRateLimiter(options =>
    {
        options.AddFixedWindowLimiter("auth", limiter =>
        {
            limiter.Window = TimeSpan.FromMinutes(1);
            limiter.PermitLimit = 10;
            limiter.QueueProcessingOrder = QueueProcessingOrder.OldestFirst;
            limiter.QueueLimit = 0;
        });

        options.RejectionStatusCode = 429;
    });

    // ========================
    // Swagger with JWT
    // ========================
    builder.Services.AddEndpointsApiExplorer();
    builder.Services.AddSwaggerGen(c =>
    {
        c.SwaggerDoc("v1", new OpenApiInfo { Title = "PlantsShop API", Version = "v1" });
        c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
        {
            Name = "Authorization",
            Type = SecuritySchemeType.Http,
            Scheme = "Bearer",
            BearerFormat = "JWT",
            In = ParameterLocation.Header,
            Description = "Enter JWT token: Bearer {token}"
        });
        c.AddSecurityRequirement(new OpenApiSecurityRequirement
        {
            {
                new OpenApiSecurityScheme
                {
                    Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
                },
                Array.Empty<string>()
            }
        });
    });

    // ========================
    // SignalR
    // ========================
    builder.Services.AddSignalR();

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
    var corsPolicy = app.Environment.IsDevelopment() ? "AllowAll" : "Production";
    app.UseCors(corsPolicy);

    app.UseSerilogRequestLogging(opts =>
    {
        opts.MessageTemplate = "HTTP {RequestMethod} {RequestPath} responded {StatusCode} in {Elapsed:0.000}ms";
    });

    app.UseMiddleware<ExceptionHandlingMiddleware>();

    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "PlantsShop API V1");
        c.RoutePrefix = string.Empty;
    });

    if (!app.Environment.IsDevelopment())
    {
        app.UseHttpsRedirection();
    }

    app.UseStaticFiles();
    app.UseRateLimiter();
    app.UseAuthentication();
    app.UseAuthorization();

    app.MapControllers();
    app.MapHealthChecks("/health");
    app.MapHub<OrderHub>("/hubs/orders");
    app.MapHub<ChatHub>("/hubs/chat");

    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "PlantsShop API terminated unexpectedly");
}
finally
{
    Log.CloseAndFlush();
}