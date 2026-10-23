using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Skill;
using be.Models;

namespace be.Dtos.Character
{
    public class CreateCharacterDto : IValidatableObject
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
        public string? Usage { get; set; }
        [Required]
        public List<CreateSkillDto> SkillDtos { get; set; } = new();
        public RecommendStatsDto RecommendStatsDto { get; set; } = new();

        public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
        {
            if (SkillDtos == null || SkillDtos.Count != 3)
            {
                yield return new ValidationResult(
                    "Character must have exactly 3 skills.",
                    new[] { nameof(SkillDtos) });
                yield break;
            }

            var slots = SkillDtos.Select(skill => skill.Slot).OrderBy(slot => slot);
            if (!slots.SequenceEqual(new[] { 1, 2, 3 }))
            {
                yield return new ValidationResult(
                    "Skill slots must be 1, 2, and 3 without duplicates.",
                    new[] { nameof(SkillDtos) });
            }
        }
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