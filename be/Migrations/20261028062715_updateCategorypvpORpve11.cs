using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace be.Migrations
{
    /// <inheritdoc />
    public partial class updateCategorypvpORpve11 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "26a65955-7e37-4147-8cd8-72dff76f31b5");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "a5ffb8f8-c953-4abc-8ac0-c34d1b4f6546");

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { "22c8af7d-85b0-4ea0-a326-d211bb2bbaba", null, "Admin", "ADMIN" },
                    { "eaf14329-c0f3-4adf-aa0d-181e8bf838a4", null, "User", "USER" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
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
                    { "26a65955-7e37-4147-8cd8-72dff76f31b5", null, "Admin", "ADMIN" },
                    { "a5ffb8f8-c953-4abc-8ac0-c34d1b4f6546", null, "User", "USER" }
                });
        }
    }
}
