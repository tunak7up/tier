using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace be.Dtos.Skill
{
    public class UpdateSkillDto
    {
        public int? UpgradePriority { get; set; }
        public string? Name { get; set; }
        public string? Description { get; set; }
        public int? Cooldown { get; set; }
        public int? SoulBurnCost { get; set; }
        public string? SoulBurnEffect { get; set; }
        public string? ImageUrl { get; set; }
    }
}