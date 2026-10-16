using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Character;
using be.Models;

namespace be.Interfaces
{
    public interface ISkillRepo
    {
        Task<List<Skill>> GetAllAsync();
        Task<Skill?> AddSkillAsync(int CharacterId, SkillDto dto);
    }
}