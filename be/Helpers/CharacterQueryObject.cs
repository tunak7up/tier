using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace be.Helpers
{
    public class CharacterQueryObject
    {
        public int? CharacterId { get; set; }
        public bool TierRating { get; set; } = false;
    }
}