using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Models;

namespace be.Helpers
{
    public class TeamQueryObject
    {
        public int? CharacterId { get; set; }
        public Mode? Mode { get; set; }
        public TeamType? TeamType { get; set; }
    }
}