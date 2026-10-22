using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Models;

namespace be.Dtos.Character
{
    public class CharacterTierDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public int Rarity { get; set; } // 3, 4, 5
        public Element Element { get; set; }
        public Class Class { get; set; }
        public string? ImageUrl { get; set; }
    }
}