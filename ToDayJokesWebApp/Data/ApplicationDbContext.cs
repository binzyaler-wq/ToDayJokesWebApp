using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using ToDayJokesWebApp.Models;

namespace ToDayJokesWebApp.Data
{
    public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : IdentityDbContext(options)
    {
        public DbSet<ToDayJokesWebApp.Models.Jokes> Jokes { get; set; } = default!;
    }
}
