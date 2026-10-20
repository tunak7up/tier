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
        public Tier Tier { get; set; }
        public DateTime UpdatedAt { get; set; }
        public int CharacterId { get; set; }
        public int TierListId { get; set; }
    }
}