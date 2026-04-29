using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PlantsShop.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddHeroSlidesJson : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "HeroSlidesJson",
                table: "SiteSettings",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "HeroSlidesJson",
                table: "SiteSettings");
        }
    }
}
