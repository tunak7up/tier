using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Skill;
using be.Dtos.Skill;
using be.Helpers;
using be.Models;

namespace be.Interfaces
{
    public interface ISkillRepo
    {
        Task<List<GetSkillWithCharacterDto>> GetAllAsync(SkillQueryObject query);
        Task<Skill?> AddSkillAsync(int CharacterId, CreateSkillDto dto);
    }
}