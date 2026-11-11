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
    public class ApplicationDBContext : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDBContext(DbContextOptions<ApplicationDBContext> dbContextOptions) : base(dbContextOptions)
        {

        }
        public DbSet<Character> Characters { get; set; }
        public DbSet<Skill> Skills { get; set; }
        public DbSet<TierList> TierLists { get; set; }
        public DbSet<TierRating> TierRatings { get; set; }
        public DbSet<TierRatingLog> TierRatingLogs { get; set; }
        public DbSet<Team> Teams { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);
            builder.Entity<Team>()
                .Property(team => team.Display)
                .HasDefaultValue(true);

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

            //cac quan he n-n
            //1 team co cac member, 1 member thuoc nhieu team 
            builder.Entity<TeamMember>()
            .HasKey(tm => new { tm.CharacterId, tm.TeamId }); // Khóa chính gồm 2 cột

            builder.Entity<TeamMember>()
                .HasOne(tm => tm.Character)
                .WithMany(c => c.TeamMembers)
                .HasForeignKey(tm => tm.CharacterId);

            builder.Entity<TeamMember>()
                .HasOne(tm => tm.Team)
                .WithMany(t => t.TeamMembers)
                .HasForeignKey(tm => tm.TeamId);
            builder.Entity<TeamMember>()
                .HasIndex(tm => new { tm.TeamId, tm.Slot })
                .IsUnique();
            //1 team co nhieu counter, 1 character co the counter nhieu team
            builder.Entity<TeamCounter>()
            .HasKey(tc => new { tc.CharacterId, tc.TeamId }); // Khóa chính gồm 2 cột

            builder.Entity<TeamCounter>()
                .HasOne(tc => tc.Character)
                .WithMany(c => c.TeamCounters)
                .HasForeignKey(tc => tc.CharacterId);

            builder.Entity<TeamCounter>()
                .HasOne(tc => tc.Team)
                .WithMany(t => t.TeamCounters)
                .HasForeignKey(tc => tc.TeamId);

            List<IdentityRole> roles = new List<IdentityRole>
            {
                new IdentityRole
                {
                    Id = "a64251a6-0009-4cf6-adde-58cda12d6145",
                    Name = "Admin",
                    NormalizedName = "ADMIN"
                },
                new IdentityRole
                {
                    Id = "37204cb7-7519-418c-905e-eb6c9580455c",
                    Name = "User",
                    NormalizedName = "USER"
                }
            };
            builder.Entity<IdentityRole>().HasData(roles);
        }
    }
}