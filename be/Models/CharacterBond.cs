using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace be.Models
{
    public class CharacterBond
    {
        public int Priority { get; set; }
        public int CharacterId { get; set; }
        public int BondId { get; set; }
        public Character? Character { get; set; }
        public Bond? Bond { get; set; }
    }
}