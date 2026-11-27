using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos;
using be.Dtos.TierRating;
using be.Models;

namespace be.Mappers
{
    public static class TierRatingMapper
    {
        public static TierRating ToTierRatingFromCreateDto(this CreateTierRatingDto dto)
        {
            return new TierRating
            {
                Tier = dto.Tier,
                CategoryPvp = dto.CategoryPVP,
                CategoryPve = dto.CategoryPve
            };
        }
        public static TierRatingDto ToDtoFromTierRating(this TierRating tier)
        {
            return new TierRatingDto
            {
                Id = tier.Id,
                Tier = tier.Tier.ToString(),
                CategoryPvp = tier.CategoryPvp.ToString() ?? "",
                CategoryPve = tier.CategoryPve.ToString() ?? "",
                UpdatedAt = tier.UpdatedAt,
                CharacterId = tier.CharacterId,
                TierListId = tier.TierListId
            };
        }
        public static TierRatingLogDto ToDtoFromLog(this TierRatingLog log)
        {
            return new TierRatingLogDto
            {
                Id = log.Id,
                OldTier = log.OldTier,
                NewTier = log.NewTier,
                OldCategoryPve = log.OldCategoryPve.ToString() ?? "",
                OldCategoryPvp = log.OldCategoryPvp.ToString() ?? "",
                CategoryPve = log.CategoryPve.ToString() ?? "",
                CategoryPvp = log.CategoryPvp.ToString() ?? "",
                Reason = log.Reason,
                ChangedAt = log.ChangedAt,
                CharacterId = log.CharacterId,
                TierListId = log.TierListId
            };
        }
    }
}