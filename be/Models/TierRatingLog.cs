using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace be.Models
{
    public class TierRatingLog
    {
        public int Id { get; set; }

        public Tier? OldTier { get; set; } // null khi nhân vật mới được xếp hạng lần đầu
        public Tier NewTier { get; set; }
        public string? Reason { get; set; }
        // public string? ChangedByUserId { get; set; }
        public DateTime ChangedAt { get; set; } = DateTime.UtcNow;

        public int CharacterId { get; set; }
        public int TierListId { get; set; }
        public Character? Character { get; set; }
        public TierList? TierList { get; set; }
    }
}