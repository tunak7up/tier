using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Character;
using be.Models;

namespace be.Mappers
{
    public static class SkillMapper
    {
        public static Skill ToSkill(SkillDto dto)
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
    }
}