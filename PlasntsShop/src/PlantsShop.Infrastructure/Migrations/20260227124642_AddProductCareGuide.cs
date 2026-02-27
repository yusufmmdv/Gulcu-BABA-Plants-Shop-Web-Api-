using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PlantsShop.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddProductCareGuide : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "CareDifficulty",
                table: "Products",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CareLight",
                table: "Products",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CareTemperature",
                table: "Products",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CareWater",
                table: "Products",
                type: "nvarchar(max)",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CareDifficulty",
                table: "Products");

            migrationBuilder.DropColumn(
                name: "CareLight",
                table: "Products");

            migrationBuilder.DropColumn(
                name: "CareTemperature",
                table: "Products");

            migrationBuilder.DropColumn(
                name: "CareWater",
                table: "Products");
        }
    }
}
