using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Data;
using be.Dtos.Skill;
using be.Dtos.Skill;
using be.Helpers;
using be.Interfaces;
using be.Mappers;
using be.Models;
using Microsoft.EntityFrameworkCore;

namespace be.Repository
{
    public class SkillRepo : ISkillRepo
    {
        private readonly ApplicationDBContext _context;
        public SkillRepo(ApplicationDBContext context)
        {
            _context = context;
        }
        public async Task<Skill?> AddSkillAsync(int CharacterId, CreateSkillDto dto)
        {
            var skill = dto.ToSkillFromDto();
            skill.CharacterId = CharacterId;

            var skills = await _context.Skills.Where(s => s.CharacterId == CharacterId).Select(s => s.Slot).ToListAsync();
            if (skills.Contains(dto.Slot))
            {
                return null;
            }

            await _context.Skills.AddAsync(skill);
            await _context.SaveChangesAsync();
            return skill;
        }

        public async Task<List<Skill>?> DeleteByCharacterIdAsync(int id)
        {
            List<Skill>? skills = await _context.Skills.Where(s => s.CharacterId == id).ToListAsync();
            if (skills.Count == 0)
            {
                return null;
            }
            foreach (Skill s in skills)
            {
                _context.Remove(s);
            }
            await _context.SaveChangesAsync();
            return skills;
        }

        public async Task<List<SkillDto>> GetAllAsync(SkillQueryObject query)
        {
            var skills = _context.Skills.AsQueryable();
            if (query.CharacterId != null)
            {
                skills = skills.Where(s => s.Character.Id == query.CharacterId);
            }
            if (!string.IsNullOrWhiteSpace(query.CharacterName))
            {
                skills = skills.Where(s => s.Character.Name == query.CharacterName);
            }
            return await skills.Select(s => new SkillDto
            {
                Id = s.Id,
                Slot = s.Slot,
                UpgradePriority = s.UpgradePriority,
                Name = s.Name,
                Description = s.Description,
                Cooldown = s.Cooldown,
                SoulBurnCost = s.SoulBurnCost,
                SoulBurnEffect = s.SoulBurnEffect,
                ImageUrl = s.ImageUrl,
                CharacterId = s.CharacterId,
                CharacterName = s.Character.Name
            }).OrderBy(s => s.CharacterId).ToListAsync();
        }

        public async Task<Skill?> UpdateAsync(int CharacterId, int Slot, UpdateSkillDto dto)
        {
            var skill = await _context.Skills.FirstOrDefaultAsync(s => s.CharacterId == CharacterId && s.Slot == Slot);
            if (skill == null)
            {
                return null;
            }
            if (dto.UpgradePriority != null)
            {
                skill.UpgradePriority = dto.UpgradePriority.Value;
            }
            if (dto.Name != null)
            {
                skill.Name = dto.Name;
            }
            if (dto.Description != null)
            {
                skill.Description = dto.Description;
            }
            if (dto.Cooldown != null)
            {
                skill.Cooldown = dto.Cooldown.Value;
            }
            if (dto.SoulBurnCost != null)
            {
                skill.SoulBurnCost = dto.SoulBurnCost.Value;
            }
            if (dto.SoulBurnEffect != null)
            {
                skill.SoulBurnEffect = dto.SoulBurnEffect;
            }
            if (dto.ImageUrl != null)
            {
                skill.ImageUrl = dto.ImageUrl;
            }
            await _context.SaveChangesAsync();
            return skill;
        }
    }
}