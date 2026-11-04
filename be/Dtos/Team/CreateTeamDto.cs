using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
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
        public string? CreatedBy { get; set; }
        [Length(1, 4, ErrorMessage = "Number of member must between 1 and 4")]
        public List<int> MemberIds { get; set; } = new();

        public List<int> CounterIds { get; set; } = new();
    }
}