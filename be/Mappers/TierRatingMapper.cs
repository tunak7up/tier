using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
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
                CharacterId = dto.CharacterId,
                TierListId = dto.TierListId
            };
        }
        public static TierRatingDto ToDtoFromTierRating(this TierRating tier)
        {
            return new TierRatingDto
            {
                Id = tier.Id,
                Tier = tier.Tier.ToString(),
                UpdatedAt = tier.UpdatedAt,
                CharacterId = tier.CharacterId,
                TierListId = tier.TierListId
            };
        }
    }
}