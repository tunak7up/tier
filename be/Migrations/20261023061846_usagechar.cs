using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace be.Migrations
{
    /// <inheritdoc />
    public partial class usagechar : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "40046448-fe86-4c3a-bc90-566b9e8d38df");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "677f33fe-b7c1-4970-9d3b-316cb7f9d894");

            migrationBuilder.DropColumn(
                name: "ChangedByUserId",
                table: "TierRatingLogs");

            migrationBuilder.AddColumn<string>(
                name: "Usage",
                table: "Characters",
                type: "text",
                nullable: true);

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { "8a91170f-1d8c-4d19-a460-98c5f4ee1b9b", null, "User", "USER" },
                    { "cd442f59-f698-418f-b93b-336079573a22", null, "Admin", "ADMIN" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "8a91170f-1d8c-4d19-a460-98c5f4ee1b9b");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "cd442f59-f698-418f-b93b-336079573a22");

            migrationBuilder.DropColumn(
                name: "Usage",
                table: "Characters");

            migrationBuilder.AddColumn<string>(
                name: "ChangedByUserId",
                table: "TierRatingLogs",
                type: "text",
                nullable: true);

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { "40046448-fe86-4c3a-bc90-566b9e8d38df", null, "User", "USER" },
                    { "677f33fe-b7c1-4970-9d3b-316cb7f9d894", null, "Admin", "ADMIN" }
                });
        }
    }
}
