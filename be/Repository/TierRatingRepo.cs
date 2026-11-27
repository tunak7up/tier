using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Data;
using be.Dtos.TierRating;
using be.Helpers;
using be.Interfaces;
using be.Models;
using Microsoft.EntityFrameworkCore;

namespace be.Repository
{
    public class TierRatingRepo : ITierRatingRepo
    {
        private readonly ApplicationDBContext _context;
        public TierRatingRepo(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<TierRating> CreateAsync(
            TierRating tierRating,
            string reason,
            Tier? oldTier = null,
            CategoryPVE? oldCategoryPve = null,
            CategoryPVP? oldCategoryPvp = null)
        {
            await _context.TierRatings.AddAsync(tierRating);
            var tierRatingLog = new TierRatingLog
            {
                OldTier = oldTier,
                NewTier = tierRating.Tier,
                OldCategoryPve = oldCategoryPve,
                OldCategoryPvp = oldCategoryPvp,
                CategoryPve = tierRating.CategoryPve,
                CategoryPvp = tierRating.CategoryPvp,
                Reason = reason,
                CharacterId = tierRating.CharacterId,
                TierListId = tierRating.TierListId
            };
            await _context.TierRatingLogs.AddAsync(tierRatingLog);
            await _context.SaveChangesAsync();
            return tierRating;
        }

        public async Task<int> DeleteAllAsync()
        {
            int deleted = await _context.TierRatings.ExecuteDeleteAsync();
            await _context.SaveChangesAsync();
            return deleted;
        }

        public async Task<TierRating?> DeleteAsync(int characterId, int tierListId, DeleteTierRatingQueryObject query)
        {
            var tierRating = await _context.TierRatings.FirstOrDefaultAsync(t =>
                t.CharacterId == characterId
                && t.TierListId == tierListId
                && (
                    (query.CategoryPve.HasValue && t.CategoryPve == query.CategoryPve && t.CategoryPvp == null)
                    || (query.CategoryPvp.HasValue && t.CategoryPvp == query.CategoryPvp && t.CategoryPve == null)
                ));
            if (tierRating == null)
            {
                return null;
            }
            _context.TierRatings.Remove(tierRating);
            await _context.SaveChangesAsync();
            return tierRating;
        }

        public async Task<List<TierRating>> GetAllAsync(TierRatingQueryObject query)
        {
            var tierRatings = _context.TierRatings.AsQueryable();
            if (query.CharacterId != null)
            {
                tierRatings = tierRatings.Where(t => t.CharacterId == query.CharacterId);
            }
            if (query.TierListId != null)
            {
                tierRatings = tierRatings.Where(t => t.TierListId == query.TierListId);
            }
            return await tierRatings.ToListAsync();
        }

        public async Task<TierRating?> UpdateAsync(int characterId, int tierListId, UpdateTierRatingQueryObject query, UpdateTierRatingDto dto)
        {
            var tierRating = await _context.TierRatings.FirstOrDefaultAsync(t =>
                t.CharacterId == characterId
                && t.TierListId == tierListId
                && (
                    (query.CategoryPve.HasValue && t.CategoryPve == query.CategoryPve && t.CategoryPvp == null)
                    || (query.CategoryPvp.HasValue && t.CategoryPvp == query.CategoryPvp && t.CategoryPve == null)
                ));
            if (tierRating == null)
            {
                return null;
            }
            if (dto.Tier is null)
            {
                return null;
            }
            var tierRatingLog = new TierRatingLog
            {
                OldTier = tierRating.Tier,
                CategoryPve = tierRating.CategoryPve,
                CategoryPvp = tierRating.CategoryPvp,
                OldCategoryPve = tierRating.CategoryPve,
                OldCategoryPvp = tierRating.CategoryPvp,
                Reason = dto.Reason,
                CharacterId = characterId,
                TierListId = tierListId
            };
            if (dto.Tier == tierRating.Tier)
            {
                return tierRating;
            }
            tierRating.Tier = dto.Tier.Value;
            tierRatingLog.NewTier = tierRating.Tier;
            tierRating.UpdatedAt = DateTime.UtcNow;
            await _context.TierRatingLogs.AddAsync(tierRatingLog);
            await _context.SaveChangesAsync();
            return tierRating;
        }
    }
}