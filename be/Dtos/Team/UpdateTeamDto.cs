using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;
using be.Models;

namespace be.Dtos.Team
{
    public class UpdateTeamDto
    {
        [StringLength(100, ErrorMessage = "Name cannot exceed 100 characters")]
        public string? Name { get; set; }
        public Mode? Mode { get; set; }
        public TeamType? TeamType { get; set; }
        [StringLength(4000, ErrorMessage = "Tips cannot exceed 4000 characters")]
        public string? Tips { get; set; }
        public bool? Display { get; set; }
        [MaxLength(4, ErrorMessage = "No more than 4 Members for a team are allowed.")]
        public List<int>? MemberIds { get; set; }
        [MaxLength(4, ErrorMessage = "No more than 4 Slots for a team are allowed.")]
        public List<TeamMemberSlotDto>? MemberSlots { get; set; }
        [MaxLength(12, ErrorMessage = "No more than 12 Counters for a team are allowed.")]
        public List<int>? CounterIds { get; set; }
    }
}