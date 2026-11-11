using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Models;

namespace be.Dtos.Team
{
    public class UpdateTeamDto
    {
        public string? Name { get; set; }
        public Mode? Mode { get; set; }
        public TeamType? TeamType { get; set; }
        public string? Tips { get; set; }
        public bool? Display { get; set; }
        public List<int>? MemberIds { get; set; }
        public List<TeamMemberSlotDto>? MemberSlots { get; set; }
        public List<int>? CounterIds { get; set; }
    }
}