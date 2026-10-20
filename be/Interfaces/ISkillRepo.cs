using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Skill;
using be.Helpers;
using be.Models;

namespace be.Interfaces
{
    public interface ISkillRepo
    {
        Task<List<SkillDto>> GetAllAsync(SkillQueryObject query);
        Task<Skill?> AddSkillAsync(int CharacterId, CreateSkillDto dto);
        Task<List<Skill>?> DeleteByCharacterIdAsync(int id);
        Task<Skill?> UpdateAsync(int CharacterId, int Slot, UpdateSkillDto dto);
    }
}