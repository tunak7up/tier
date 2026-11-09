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
        public string? Name { get; set; }
        public Mode? Mode { get; set; }
        public TeamType? TeamType { get; set; }
        public string? Tips { get; set; }
        [Length(1, 4, ErrorMessage = "Number of member must between 1 and 4")]
        public List<int>? MemberIds { get; set; }
        public List<int>? CounterIds { get; set; }
    }
}