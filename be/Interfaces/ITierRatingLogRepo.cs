using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Models;

namespace be.Interfaces
{
    public interface ITierRatingLogRepo
    {
        Task<TierRatingLog> CreateAsync(TierRatingLog log);
        Task<List<TierRatingLog>> GetAllAsync();
        Task<int> DeleteAllAsync();
    }
}