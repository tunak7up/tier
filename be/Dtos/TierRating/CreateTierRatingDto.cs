using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Models;

namespace be.Dtos.TierRating
{
    public class CreateTierRatingDto
    {
        public Tier Tier { get; set; }
        public Tier? OldTier { get; set; }
        public CategoryPVE? OldCategoryPve { get; set; } = null;
        public CategoryPVP? OldCategoryPvp { get; set; } = null;
        public CategoryPVE? CategoryPve { get; set; } = null;
        public CategoryPVP? CategoryPVP { get; set; } = null;
        public string? Reason { get; set; }
    }
}