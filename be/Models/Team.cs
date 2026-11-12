using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Threading.Tasks;

namespace be.Models
{
    public class Team
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public Mode Mode { get; set; }
        public TeamType TeamType { get; set; }
        public string? Tips { get; set; }
        public string? CreatedBy { get; set; }
        public string? CreatorUserId { get; set; }
        public bool Display { get; set; } = true;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        [Length(1, 4)]
        public List<TeamMember> TeamMembers { get; set; } = new();
        public List<TeamCounter> TeamCounters { get; set; } = new(); //this list mean your team weak Against which ones if TeamType is Defense and strong Against which ones if TeamType is Offense
    }
    public class TeamMember
    {
        public int CharacterId { get; set; }
        public int TeamId { get; set; }
        [Range(1, 4)]
        public int Slot { get; set; }
        public Character? Character { get; set; }
        public Team? Team { get; set; }
    }
    public class TeamCounter
    {
        public int CharacterId { get; set; }
        public int TeamId { get; set; }
        public Character? Character { get; set; }
        public Team? Team { get; set; }
    }
}