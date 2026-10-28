using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Models;

namespace be.Helpers
{
    public class DeleteTierRatingQueryObject
    {
        public CategoryPVE? CategoryPve { get; set; }
        public CategoryPVP? CategoryPvp { get; set; }
    }
}