using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.TierRating;
using be.Helpers;
using be.Models;

namespace be.Interfaces
{
    public interface ITierRatingRepo
    {
        Task<TierRating> CreateAsync(
            TierRating tierRating,
            string reason,
            Tier? oldTier = null,
            CategoryPVE? oldCategoryPve = null,
            CategoryPVP? oldCategoryPvp = null);
        Task<List<TierRating>> GetAllAsync(TierRatingQueryObject query);
        Task<TierRating?> UpdateAsync(int characterId, int tierListId, UpdateTierRatingQueryObject query, UpdateTierRatingDto dto);
        Task<int> DeleteAllAsync();
        Task<TierRating?> DeleteAsync(int characterId, int tierListId, DeleteTierRatingQueryObject query);
    }
}