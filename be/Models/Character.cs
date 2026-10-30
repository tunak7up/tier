using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;

namespace be.Models
{
    public class Character
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public int Rarity { get; set; } // 3, 4, 5
        public Element Element { get; set; }
        public Class Class { get; set; }
        public string? ImageUrl { get; set; }
        public string? FullImageUrl { get; set; }
        public string? Usage { get; set; }

        public List<Skill> Skills { get; set; } = new();
        public List<TierRating> TierRatings { get; set; } = new();
        public RecommendStats recommendStats { get; set; } = new();
        public List<TeamMember> TeamMembers { get; set; } = new();
        public List<TeamCounter> TeamCounters { get; set; } = new();
    }

    [Owned]
    public class RecommendStats //nhap tay khi can
    {
        public string? Attack { get; set; }
        public string? Health { get; set; }
        public string? Defense { get; set; }
        public string? Speed { get; set; }
        public string? CritChance { get; set; }
        public string? CritDamage { get; set; }
        public string? Effectiveness { get; set; }
        public string? EffectResistance { get; set; }
    }
}