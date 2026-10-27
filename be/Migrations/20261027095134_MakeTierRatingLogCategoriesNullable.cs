using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace be.Migrations
{
    /// <inheritdoc />
    public partial class MakeTierRatingLogCategoriesNullable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "9eeacb00-ca0c-4ccb-bba4-95b6b0a3b78e");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "fa8f9619-577d-4d27-9238-eb6bb90d2138");

            migrationBuilder.AlterColumn<int>(
                name: "NewCategoryPvp",
                table: "TierRatingLogs",
                type: "integer",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "integer");

            migrationBuilder.AlterColumn<int>(
                name: "NewCategoryPve",
                table: "TierRatingLogs",
                type: "integer",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "integer");

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { "4d542b9d-3eec-4df5-9aef-4719e53ef60c", null, "User", "USER" },
                    { "e0cada98-1096-4b55-9611-81228ecc3e87", null, "Admin", "ADMIN" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "4d542b9d-3eec-4df5-9aef-4719e53ef60c");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "e0cada98-1096-4b55-9611-81228ecc3e87");

            migrationBuilder.AlterColumn<int>(
                name: "NewCategoryPvp",
                table: "TierRatingLogs",
                type: "integer",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "integer",
                oldNullable: true);

            migrationBuilder.AlterColumn<int>(
                name: "NewCategoryPve",
                table: "TierRatingLogs",
                type: "integer",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "integer",
                oldNullable: true);

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { "9eeacb00-ca0c-4ccb-bba4-95b6b0a3b78e", null, "User", "USER" },
                    { "fa8f9619-577d-4d27-9238-eb6bb90d2138", null, "Admin", "ADMIN" }
                });
        }
    }
}
