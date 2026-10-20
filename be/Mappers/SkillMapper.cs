using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Skill;
using be.Models;

namespace be.Mappers
{
    public static class SkillMapper
    {
        public static Skill ToSkillFromDto(this CreateSkillDto dto)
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
                ImageUrl = dto.ImageUrl,
            };
        }
        public static SkillDto ToDtoFromSkill(this Skill skill)
        {
            return new SkillDto
            {
                Id = skill.Id,
                Slot = skill.Slot,
                UpgradePriority = skill.UpgradePriority,
                Name = skill.Name,
                Description = skill.Description,
                Cooldown = skill.Cooldown,
                SoulBurnCost = skill.SoulBurnCost,
                SoulBurnEffect = skill.SoulBurnEffect,
                ImageUrl = skill.ImageUrl,
                CharacterId = skill.CharacterId,
                CharacterName = skill.Character.Name
            };
        }
    }
}