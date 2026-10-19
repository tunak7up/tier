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

            await _context.Skills.AddAsync(skill);
            await _context.SaveChangesAsync();
            return skill;
        }

        public async Task<List<GetSkillWithCharacterDto>> GetAllAsync(SkillQueryObject query)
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
            return await skills.Select(s => new GetSkillWithCharacterDto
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
            }).ToListAsync();
        }
    }
}