using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace be.Dtos.Skill
{
    public class CreateSkillDto
    {
        [AllowedValues(1, 2, 3)]
        [Range(1, 3)]
        public int Slot { get; set; } // 1, 2, 3
        [AllowedValues(1, 2, 3)]
        [Range(1, 3)]
        public int? UpgradePriority { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int? Cooldown { get; set; }
        public int SoulBurnCost { get; set; }
        public string? SoulBurnEffect { get; set; }
        public string? ImageUrl { get; set; }
    }
}