using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace be.Migrations
{
    /// <inheritdoc />
    public partial class updateCategorypvpORpve : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_TierRatings_CharacterId",
                table: "TierRatings");

            migrationBuilder.DropIndex(
                name: "IX_TierRatingLogs_CharacterId_TierListId",
                table: "TierRatingLogs");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "34877dec-ff13-445d-be15-912d7ce0263a");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "7c776abf-1f50-46f8-8f5d-bb9a4ea6016b");

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { "26a65955-7e37-4147-8cd8-72dff76f31b5", null, "Admin", "ADMIN" },
                    { "a5ffb8f8-c953-4abc-8ac0-c34d1b4f6546", null, "User", "USER" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_TierRatings_CharacterId_TierListId_CategoryPve_CategoryPvp",
                table: "TierRatings",
                columns: new[] { "CharacterId", "TierListId", "CategoryPve", "CategoryPvp" },
                unique: true);

            migrationBuilder.AddCheckConstraint(
                name: "CK_TierRating_OneCategory",
                table: "TierRatings",
                sql: "(\"CategoryPve\" IS NOT NULL AND \"CategoryPvp\" IS NULL)\nOR\n(\"CategoryPve\" IS NULL AND \"CategoryPvp\" IS NOT NULL)");

            migrationBuilder.CreateIndex(
                name: "IX_TierRatingLogs_CharacterId_TierListId_CategoryPve_CategoryP~",
                table: "TierRatingLogs",
                columns: new[] { "CharacterId", "TierListId", "CategoryPve", "CategoryPvp" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_TierRatings_CharacterId_TierListId_CategoryPve_CategoryPvp",
                table: "TierRatings");

            migrationBuilder.DropCheckConstraint(
                name: "CK_TierRating_OneCategory",
                table: "TierRatings");

            migrationBuilder.DropIndex(
                name: "IX_TierRatingLogs_CharacterId_TierListId_CategoryPve_CategoryP~",
                table: "TierRatingLogs");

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
                    { "34877dec-ff13-445d-be15-912d7ce0263a", null, "User", "USER" },
                    { "7c776abf-1f50-46f8-8f5d-bb9a4ea6016b", null, "Admin", "ADMIN" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_TierRatings_CharacterId",
                table: "TierRatings",
                column: "CharacterId");

            migrationBuilder.CreateIndex(
                name: "IX_TierRatingLogs_CharacterId_TierListId",
                table: "TierRatingLogs",
                columns: new[] { "CharacterId", "TierListId" });
        }
    }
}
