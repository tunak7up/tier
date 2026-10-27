using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Models;

namespace be.Dtos.TierRating
{
    public class TierRatingDto
    {
        public int Id { get; set; }
        public string Tier { get; set; } = string.Empty;
        public string CategoryPve { get; set; } = string.Empty;
        public string CategoryPvp { get; set; } = string.Empty;
        public DateTime UpdatedAt { get; set; }
        public int CharacterId { get; set; }
        public int TierListId { get; set; }
    }
}