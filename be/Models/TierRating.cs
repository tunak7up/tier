using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace be.Models
{
    public class TierRating
    {
        public int Id { get; set; }
        public Tier Tier { get; set; }
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public int CharacterId { get; set; }
        public int TierListId { get; set; }
        public Character? Character { get; set; }
        public TierList? TierList { get; set; }
    }
}