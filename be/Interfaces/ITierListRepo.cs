using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Skill;
using be.Dtos.TierList;
using be.Models;

namespace be.Interfaces
{
    public interface ITierListRepo
    {
        Task<TierList> CreateAsync(TierList tierList);
        Task<List<TierList>> GetAllAsync();
        Task<bool> ExistsAsync(int id);
        Task<TierList?> GetByIdAsync(int id);
        Task<TierList?> UpdateAsync(int id, UpdateTierListDto dto);
    }
}