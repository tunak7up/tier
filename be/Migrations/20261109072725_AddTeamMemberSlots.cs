using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace be.Migrations
{
    /// <inheritdoc />
    public partial class AddTeamMemberSlots : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_TeamMember_TeamId",
                table: "TeamMember");

            migrationBuilder.AddColumn<int>(
                name: "Slot",
                table: "TeamMember",
                type: "integer",
                nullable: true);

            migrationBuilder.Sql(
                """
                WITH numbered_members AS (
                    SELECT "TeamId", "CharacterId",
                        ROW_NUMBER() OVER (PARTITION BY "TeamId" ORDER BY "CharacterId") AS slot
                    FROM "TeamMember"
                )
                UPDATE "TeamMember" AS member
                SET "Slot" = numbered_members.slot
                FROM numbered_members
                WHERE member."TeamId" = numbered_members."TeamId"
                    AND member."CharacterId" = numbered_members."CharacterId";
                """);

            migrationBuilder.AlterColumn<int>(
                name: "Slot",
                table: "TeamMember",
                type: "integer",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "integer",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_TeamMember_TeamId_Slot",
                table: "TeamMember",
                columns: new[] { "TeamId", "Slot" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_TeamMember_TeamId_Slot",
                table: "TeamMember");

            migrationBuilder.DropColumn(
                name: "Slot",
                table: "TeamMember");

            migrationBuilder.CreateIndex(
                name: "IX_TeamMember_TeamId",
                table: "TeamMember",
                column: "TeamId");
        }
    }
}
