using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Data;
using be.Dtos.Character;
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
        public async Task<Skill?> AddSkillAsync(int CharacterId, SkillDto dto)
        {
            var skill = dto.ToSkill();
            skill.CharacterId = CharacterId;

            await _context.Skills.AddAsync(skill);
            await _context.SaveChangesAsync();
            return skill;
        }

        public async Task<List<Skill>> GetAllAsync()
        {
            return await _context.Skills.ToListAsync();
        }
    }
}