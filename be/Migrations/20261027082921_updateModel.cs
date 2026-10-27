using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace be.Migrations
{
    /// <inheritdoc />
    public partial class updateModel : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_TierRatings_CharacterId_TierListId",
                table: "TierRatings");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "8a91170f-1d8c-4d19-a460-98c5f4ee1b9b");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "cd442f59-f698-418f-b93b-336079573a22");

            migrationBuilder.AddColumn<int>(
                name: "CategoryPve",
                table: "TierRatings",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "CategoryPvp",
                table: "TierRatings",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "NewCategoryPve",
                table: "TierRatingLogs",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "NewCategoryPvp",
                table: "TierRatingLogs",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "OldCategoryPve",
                table: "TierRatingLogs",
                type: "integer",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "OldCategoryPvp",
                table: "TierRatingLogs",
                type: "integer",
                nullable: true);

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { "9eeacb00-ca0c-4ccb-bba4-95b6b0a3b78e", null, "User", "USER" },
                    { "fa8f9619-577d-4d27-9238-eb6bb90d2138", null, "Admin", "ADMIN" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_TierRatings_CharacterId",
                table: "TierRatings",
                column: "CharacterId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_TierRatings_CharacterId",
                table: "TierRatings");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "9eeacb00-ca0c-4ccb-bba4-95b6b0a3b78e");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "fa8f9619-577d-4d27-9238-eb6bb90d2138");

            migrationBuilder.DropColumn(
                name: "CategoryPve",
                table: "TierRatings");

            migrationBuilder.DropColumn(
                name: "CategoryPvp",
                table: "TierRatings");

            migrationBuilder.DropColumn(
                name: "NewCategoryPve",
                table: "TierRatingLogs");

            migrationBuilder.DropColumn(
                name: "NewCategoryPvp",
                table: "TierRatingLogs");

            migrationBuilder.DropColumn(
                name: "OldCategoryPve",
                table: "TierRatingLogs");

            migrationBuilder.DropColumn(
                name: "OldCategoryPvp",
                table: "TierRatingLogs");

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { "8a91170f-1d8c-4d19-a460-98c5f4ee1b9b", null, "User", "USER" },
                    { "cd442f59-f698-418f-b93b-336079573a22", null, "Admin", "ADMIN" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_TierRatings_CharacterId_TierListId",
                table: "TierRatings",
                columns: new[] { "CharacterId", "TierListId" },
                unique: true);
        }
    }
}
