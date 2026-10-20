using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace be.Dtos.TierList
{
    public class CreateTierListDto
    {
        public required string Name { get; set; } = string.Empty;
        public required string? Description { get; set; }
    }
}