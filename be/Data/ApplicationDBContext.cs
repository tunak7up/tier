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
        public DbSet<Bond> Bonds { get; set; }
        public DbSet<Character> Characters { get; set; }
        public DbSet<CharacterBond> CharacterBonds { get; set; }
        public DbSet<Skill> Skills { get; set; }
        public DbSet<TierList> TierLists { get; set; }
        public DbSet<TierRating> TierRatings { get; set; }
        public DbSet<TierRatingLog> TierRatingLogs { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            //many to many of character and bond
            base.OnModelCreating(builder);
            builder.Entity<CharacterBond>(x => x.HasKey(p => new { p.CharacterId, p.BondId }));

            builder.Entity<CharacterBond>()
            .HasOne(u => u.Character)
            .WithMany(u => u.CharacterBonds)
            .HasForeignKey(u => u.CharacterId);

            builder.Entity<CharacterBond>()
            .HasOne(u => u.Bond)
            .WithMany(u => u.CharacterBonds)
            .HasForeignKey(u => u.BondId);

            //many to many of character and tierlist(1 char can have tier for pvp, pve, rta,...)
            base.OnModelCreating(builder);
            builder.Entity<TierRating>(x => x.HasKey(p => new { p.CharacterId, p.TierListId }));

            builder.Entity<TierRating>()
            .HasOne(u => u.Character)
            .WithMany(u => u.TierRatings)
            .HasForeignKey(u => u.CharacterId);

            builder.Entity<TierRating>()
            .HasOne(u => u.TierList)
            .WithMany(u => u.TierRatings)
            .HasForeignKey(u => u.TierListId);
            //faster log
            builder.Entity<TierRatingLog>().HasIndex(l => new { l.CharacterId, l.TierListId });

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