using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Models;

namespace be.Dtos
{
    public class TierRatingLogDto
    {
        public int Id { get; set; }

        public Tier? OldTier { get; set; } // null khi nhân vật mới được xếp hạng lần đầu
        public Tier NewTier { get; set; }
        public string OldCategoryPve { get; set; } = string.Empty;
        public string OldCategoryPvp { get; set; } = string.Empty;
        public string CategoryPve { get; set; } = string.Empty;
        public string CategoryPvp { get; set; } = string.Empty;
        public string? Reason { get; set; }
        // public string? ChangedByUserId { get; set; }
        public DateTime ChangedAt { get; set; } = DateTime.UtcNow;

        public int CharacterId { get; set; }
        public int TierListId { get; set; }
    }
}