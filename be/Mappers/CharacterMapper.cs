using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Character;
using be.Models;
using Microsoft.CodeAnalysis.CSharp.Syntax;

namespace be.Mappers
{
    public static class CharacterMapper
    {
        public static Character ToCharacter(this CreateCharacterDto dto)
        {
            return new Character
            {
                Name = dto.Name,
                Rarity = dto.Rarity,
                Element = dto.Element,
                Class = dto.Class,
                ImageUrl = dto.ImageUrl,
                Skills = dto.SkillDtos.Select(s => s.ToSkill()).ToList(),
                recommendStats = dto.RecommendStatsDto.ToRecommendStats()
            };
        }
        public static Skill ToSkill(this SkillDto dto)
        {
            return new Skill
            {
                Slot = dto.Slot,
                UpgradePriority = dto.UpgradePriority,
                Name = dto.Name,
                Description = dto.Description,
                Cooldown = dto.Cooldown,
                SoulBurnCost = dto.SoulBurnCost,
                SoulBurnEffect = dto.SoulBurnEffect,
                ImageUrl = dto.ImageUrl
            };
        }
        public static RecommendStats ToRecommendStats(this RecommendStatsDto dto)
        {
            return new RecommendStats
            {
                Attack = dto.Attack,
                Health = dto.Health,
                Defense = dto.Defense,
                Speed = dto.Speed,
                CritChance = dto.CritChance,
                CritDamage = dto.CritDamage,
                Effectiveness = dto.Effectiveness,
                EffectResistance = dto.EffectResistance
            };
        }
    }
}