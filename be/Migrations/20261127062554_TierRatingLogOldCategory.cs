using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace be.Migrations
{
    /// <inheritdoc />
    public partial class TierRatingLogOldCategory : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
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
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "OldCategoryPve",
                table: "TierRatingLogs");

            migrationBuilder.DropColumn(
                name: "OldCategoryPvp",
                table: "TierRatingLogs");
        }
    }
}
