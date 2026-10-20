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
        public int CharacterId { get; set; }
        public int TierListId { get; set; }
    }
}