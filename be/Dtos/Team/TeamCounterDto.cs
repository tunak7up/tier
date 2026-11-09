using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Models;

namespace be.Dtos.Team
{
    public class TeamCounterDto
    {
        public int CharacterId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? ImageUrl { get; set; }
        public int? Rarity { get; set; }
        public Element? Element { get; set; }
        public be.Models.Class? Class { get; set; }
    }
}