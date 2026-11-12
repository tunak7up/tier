using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Models;

namespace be.Dtos.Team
{
    public class TeamDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public Mode Mode { get; set; }
        public TeamType TeamType { get; set; }
        public string? Tips { get; set; }
        public string? CreatedBy { get; set; }
        public bool Display { get; set; }
        public bool CanManage { get; set; }
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        public List<TeamMemberDto> TeamMemberDtos { get; set; } = new();
        public List<TeamCounterDto> TeamCounterDtos { get; set; } = new(); //this list mean your team weak Against which ones if TeamType is Defense and strong Against which ones if TeamType is Offense

    }
}