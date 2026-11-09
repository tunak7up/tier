using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Models;

namespace be.Dtos.Team
{
    public class CreateTeamDto
    {
        public string Name { get; set; } = string.Empty;
        public Mode Mode { get; set; }
        public TeamType TeamType { get; set; }
        public string? Tips { get; set; }
        public List<int> MemberIds { get; set; } = new();
        public List<TeamMemberSlotDto>? MemberSlots { get; set; }
        public List<int> CounterIds { get; set; } = new();
    }
}