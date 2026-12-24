using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.TierRating;
using be.Models;

namespace be.Interfaces
{
    public interface ITierRatingLogRepo
    {
        Task<TierRatingLog> CreateAsync(TierRatingLog log);
        Task<TierRatingLog?> UpdateAsync(int id, UpdateTierRatingLogDto dto);
        Task<List<TierRatingLog>> GetAllAsync();
        Task<TierRatingLog?> DeleteAsync(int id);
        Task<int> DeleteRangeAsync(IEnumerable<int> ids);
        Task<int> DeleteAllAsync();
    }
}