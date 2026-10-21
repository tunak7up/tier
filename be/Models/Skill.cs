using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace be.Models
{
    public class Skill
    {
        public int Id { get; set; }
        public int Slot { get; set; } // 1, 2, 3
        public int? UpgradePriority { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int? Cooldown { get; set; }
        public int SoulBurnCost { get; set; } = 0;
        public string? SoulBurnEffect { get; set; }
        public string? ImageUrl { get; set; }
        public int CharacterId { get; set; }
        public Character? Character { get; set; }
    }
}