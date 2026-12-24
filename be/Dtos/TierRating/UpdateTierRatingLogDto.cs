using be.Models;

namespace be.Dtos.TierRating
{
    public class UpdateTierRatingLogDto
    {
        public Tier? OldTier { get; set; }
        public Tier? NewTier { get; set; }
        public CategoryPVP? OldCategoryPvp { get; set; }
        public CategoryPVE? OldCategoryPve { get; set; }
        public CategoryPVP? CategoryPvp { get; set; }
        public CategoryPVE? CategoryPve { get; set; }
        public string? Reason { get; set; }
    }
}
