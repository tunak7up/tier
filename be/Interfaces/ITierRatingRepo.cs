using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.TierRating;
using be.Models;

namespace be.Interfaces
{
    public interface ITierRatingRepo
    {
        Task<TierRating> CreateAsync(TierRating tierRating);
    }
}