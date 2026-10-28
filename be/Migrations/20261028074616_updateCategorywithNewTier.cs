using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace be.Migrations
{
    /// <inheritdoc />
    public partial class updateCategorywithNewTier : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "22c8af7d-85b0-4ea0-a326-d211bb2bbaba");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "eaf14329-c0f3-4adf-aa0d-181e8bf838a4");

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { "7952dc08-13b7-475f-ab9f-d4e393556947", null, "Admin", "ADMIN" },
                    { "91617288-4bbc-4972-96f8-e0d4fc25a41b", null, "User", "USER" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "7952dc08-13b7-475f-ab9f-d4e393556947");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "91617288-4bbc-4972-96f8-e0d4fc25a41b");

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { "22c8af7d-85b0-4ea0-a326-d211bb2bbaba", null, "Admin", "ADMIN" },
                    { "eaf14329-c0f3-4adf-aa0d-181e8bf838a4", null, "User", "USER" }
                });
        }
    }
}
