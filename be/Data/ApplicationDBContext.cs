using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace be.Data
{
    public class ApplicationDBContext : IdentityDbContext<AppUser>
    {
        public ApplicationDBContext(DbContextOptions dbContextOptions) : base(dbContextOptions)
        {

        }
        public DbSet<Character> Characters { get; set; }
        public DbSet<Skill> Skills { get; set; }
        public DbSet<TierList> TierLists { get; set; }
        public DbSet<TierRating> TierRatings { get; set; }
        public DbSet<TierRatingLog> TierRatingLogs { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);
            //tranh lap
            builder.Entity<TierRating>()
            .HasIndex(t => new { t.CharacterId, t.TierListId, t.CategoryPve, t.CategoryPvp })
            .IsUnique();

            //moi tierrating hoac la pvp hoac la pve
            builder.Entity<TierRating>()
            .ToTable(t => t.HasCheckConstraint(
                "CK_TierRating_OneCategory",
                """
                ("CategoryPve" IS NOT NULL AND "CategoryPvp" IS NULL)
                OR
                ("CategoryPve" IS NULL AND "CategoryPvp" IS NOT NULL)
                """
            ));

            //khong lap slot skill
            builder.Entity<Skill>()
            .HasIndex(t => new { t.CharacterId, t.Slot })
            .IsUnique();

            //faster log
            builder.Entity<TierRatingLog>().HasIndex(l => new { l.CharacterId, l.TierListId, l.CategoryPve, l.CategoryPvp });

            List<IdentityRole> roles = new List<IdentityRole>
            {
                new IdentityRole
                {
                    Name = "Admin",
                    NormalizedName = "ADMIN"
                },
                new IdentityRole
                {
                    Name = "User",
                    NormalizedName = "USER"
                }
            };
            builder.Entity<IdentityRole>().HasData(roles);
        }
    }
}