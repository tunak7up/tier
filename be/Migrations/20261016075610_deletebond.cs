using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace be.Migrations
{
    /// <inheritdoc />
    public partial class deletebond : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "CharacterBonds");

            migrationBuilder.DropTable(
                name: "Bonds");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "4676df80-0b78-4040-88a0-3c5442df1497");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "5d35a691-8766-44c7-b6e7-c58bc79abae8");

            migrationBuilder.AddColumn<int>(
                name: "SoulBurnCost",
                table: "Skills",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "FullImageUrl",
                table: "Characters",
                type: "text",
                nullable: true);

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { "00e39631-2884-4a19-8eeb-acbe1eda4b1f", null, "User", "USER" },
                    { "9145a0d1-8efe-4c36-831e-caed8173fa81", null, "Admin", "ADMIN" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "00e39631-2884-4a19-8eeb-acbe1eda4b1f");

            migrationBuilder.DeleteData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "9145a0d1-8efe-4c36-831e-caed8173fa81");

            migrationBuilder.DropColumn(
                name: "SoulBurnCost",
                table: "Skills");

            migrationBuilder.DropColumn(
                name: "FullImageUrl",
                table: "Characters");

            migrationBuilder.CreateTable(
                name: "Bonds",
                columns: table => new
                {
                    Id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    Description = table.Column<string>(type: "text", nullable: true),
                    ImageUrl = table.Column<string>(type: "text", nullable: true),
                    Name = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Bonds", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "CharacterBonds",
                columns: table => new
                {
                    CharacterId = table.Column<int>(type: "integer", nullable: false),
                    BondId = table.Column<int>(type: "integer", nullable: false),
                    Priority = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CharacterBonds", x => new { x.CharacterId, x.BondId });
                    table.ForeignKey(
                        name: "FK_CharacterBonds_Bonds_BondId",
                        column: x => x.BondId,
                        principalTable: "Bonds",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_CharacterBonds_Characters_CharacterId",
                        column: x => x.CharacterId,
                        principalTable: "Characters",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.InsertData(
                table: "AspNetRoles",
                columns: new[] { "Id", "ConcurrencyStamp", "Name", "NormalizedName" },
                values: new object[,]
                {
                    { "4676df80-0b78-4040-88a0-3c5442df1497", null, "Admin", "ADMIN" },
                    { "5d35a691-8766-44c7-b6e7-c58bc79abae8", null, "User", "USER" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_CharacterBonds_BondId",
                table: "CharacterBonds",
                column: "BondId");
        }
    }
}
