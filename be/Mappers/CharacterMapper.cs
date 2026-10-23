using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Character;
using be.Dtos.Skill;
using be.Models;
using Microsoft.CodeAnalysis.CSharp.Syntax;

namespace be.Mappers
{
    public static class CharacterMapper
    {
        public static Character ToCharacterFromCreateDto(this CreateCharacterDto dto)
        {
            ValidateSkills(dto.SkillDtos);
            return new Character
            {
                Name = dto.Name,
                Rarity = dto.Rarity,
                Element = dto.Element,
                Class = dto.Class,
                ImageUrl = dto.ImageUrl,
                FullImageUrl = dto.FullImageUrl,
                Usage = dto.Usage,
                Skills = dto.SkillDtos.Select(s => s.ToSkillFromDto()).ToList(),
                recommendStats = dto.RecommendStatsDto.ToRecommendStatsFromDto()
            };
        }
        public static void ValidateSkills(List<CreateSkillDto> skills)
        {
            if (skills == null || skills.Count != 3)
                throw new ArgumentException("Nhân vật phải có đúng 3 skill.");

            // Slot phải là 1, 2, 3 và không trùng
            var slots = skills.Select(s => s.Slot).OrderBy(x => x);
            if (!slots.SequenceEqual(new[] { 1, 2, 3 }))
                throw new ArgumentException("Slot của 3 skill phải là 1, 2, 3 và không được trùng.");
        }
        public static RecommendStats ToRecommendStatsFromDto(this RecommendStatsDto dto)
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
        public static CharacterDto ToDtoFromCharacter(this Character character)
        {
            return new CharacterDto
            {
                Id = character.Id,
                Name = character.Name,
                Rarity = character.Rarity,
                Element = character.Element,
                Class = character.Class,
                ImageUrl = character.ImageUrl,
                FullImageUrl = character.FullImageUrl,
                Usage = character.Usage,
                SkillDtos = character.Skills.Select(s => s.ToDtoFromSkill()).ToList(),
                RecommendStatsDto = new RecommendStatsDto
                {
                    Attack = character.recommendStats.Attack,
                    Health = character.recommendStats.Health,
                    Defense = character.recommendStats.Defense,
                    Speed = character.recommendStats.Speed,
                    CritChance = character.recommendStats.CritChance,
                    CritDamage = character.recommendStats.CritDamage,
                    Effectiveness = character.recommendStats.Effectiveness,
                    EffectResistance = character.recommendStats.EffectResistance
                }
            };
        }
        public static CharacterTierDto ToCharacterTierDtoFromCharacter(this Character character)
        {
            return new CharacterTierDto
            {
                Id = character.Id,
                Name = character.Name,
                Rarity = character.Rarity,
                Element = character.Element,
                Class = character.Class,
                ImageUrl = character.ImageUrl
            };
        }
    }
}