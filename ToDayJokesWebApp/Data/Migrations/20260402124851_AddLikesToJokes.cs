using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ToDayJokesWebApp.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddLikesToJokes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "Likes",
                table: "Jokes",
                type: "int",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Likes",
                table: "Jokes");
        }
    }
}
