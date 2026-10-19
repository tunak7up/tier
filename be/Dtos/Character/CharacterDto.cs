using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;
using be.Models;

namespace be.Dtos.Skill
{
    public class CharacterDto
    {
        public int Id { get; set; }
        public string? Name { get; set; } = string.Empty;
        // [Range(3, 5)]
        public int? Rarity { get; set; } // 3, 4, 5
        public Element? Element { get; set; }
        public Class? Class { get; set; }
        public string? ImageUrl { get; set; }
        public List<CreateSkillDto> SkillDtos { get; set; } = new();
        public RecommendStatsDto? RecommendStatsDto { get; set; } = new();
    }
}