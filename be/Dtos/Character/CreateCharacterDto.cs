using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Skill;
using be.Models;

namespace be.Dtos.Character
{
    public class CreateCharacterDto
    {
        [Required]
        public string Name { get; set; } = string.Empty;
        [Required]
        [Range(3, 5)]
        public int Rarity { get; set; } // 3, 4, 5
        [Required]
        public Element Element { get; set; }
        [Required]
        public Class Class { get; set; }
        public string? ImageUrl { get; set; }
        public string? FullImageUrl { get; set; }
        [Required]
        [Length(3, 3, ErrorMessage = "Character Need 3 Skill.")]
        public List<CreateSkillDto> SkillDtos { get; set; } = new();
        public RecommendStatsDto RecommendStatsDto { get; set; } = new();
    }

    public class RecommendStatsDto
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