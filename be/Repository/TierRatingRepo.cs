using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Data;
using be.Dtos.TierRating;
using be.Interfaces;
using be.Models;

namespace be.Repository
{
    public class TierRatingRepo : ITierRatingRepo
    {
        private readonly ApplicationDBContext _context;
        public TierRatingRepo(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<TierRating> CreateAsync(TierRating tierRating)
        {
            await _context.TierRatings.AddAsync(tierRating);
            await _context.SaveChangesAsync();
            return tierRating;
        }
    }
}