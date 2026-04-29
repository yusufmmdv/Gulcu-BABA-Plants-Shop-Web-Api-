using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PlantsShop.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddSiteSettings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "SiteSettings",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Currency = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    FlatRateShipping = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    FreeShippingThreshold = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    ContactAddress = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ContactPhone = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ContactEmail1 = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ContactEmail2 = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ContactHours = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BannerHomeTitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BannerHomeSubtitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BannerProductsTitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BannerProductsSubtitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BannerBlogTitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BannerBlogSubtitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BannerContactTitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BannerContactSubtitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BannerProfileTitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BannerProfileSubtitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BannerWishlistTitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BannerWishlistSubtitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BannerCartTitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BannerCartSubtitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SiteSettings", x => x.Id);
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "SiteSettings");
        }
    }
}
