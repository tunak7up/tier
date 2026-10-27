using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace be.Migrations
{
    /// <inheritdoc />
    public partial class removetierratingOldCategoryLog : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "4d542b9d-3eec-4df5-9aef-4719e53ef60c");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "e0cada98-1096-4b55-9611-81228ecc3e87");

            migrationBuilder.DropColumn(
                name: "NewCategoryPve",
                table: "TierRatingLogs");

            migrationBuilder.DropColumn(
                name: "NewCategoryPvp",
                table: "TierRatingLogs");

            migrationBuilder.RenameColumn(
                name: "OldCategoryPvp",
                table: "TierRatingLogs",
                newName: "CategoryPvp");

            migrationBuilder.RenameColumn(
                name: "OldCategoryPve",
                table: "TierRatingLogs",
                newName: "CategoryPve");

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { "34877dec-ff13-445d-be15-912d7ce0263a", null, "User", "USER" },
                    { "7c776abf-1f50-46f8-8f5d-bb9a4ea6016b", null, "Admin", "ADMIN" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "34877dec-ff13-445d-be15-912d7ce0263a");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "7c776abf-1f50-46f8-8f5d-bb9a4ea6016b");

            migrationBuilder.RenameColumn(
                name: "CategoryPvp",
                table: "TierRatingLogs",
                newName: "OldCategoryPvp");

            migrationBuilder.RenameColumn(
                name: "CategoryPve",
                table: "TierRatingLogs",
                newName: "OldCategoryPve");

            migrationBuilder.AddColumn<int>(
                name: "NewCategoryPve",
                table: "TierRatingLogs",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "NewCategoryPvp",
                table: "TierRatingLogs",
                type: "integer",
                nullable: true);

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { "4d542b9d-3eec-4df5-9aef-4719e53ef60c", null, "User", "USER" },
                    { "e0cada98-1096-4b55-9611-81228ecc3e87", null, "Admin", "ADMIN" }
                });
        }
    }
}
