using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Data;
using be.Interfaces;
using be.Models;
using Microsoft.EntityFrameworkCore;

namespace be.Repository
{
    public class TierRatingLogRepo : ITierRatingLogRepo
    {
        private readonly ApplicationDBContext _context;
        public TierRatingLogRepo(ApplicationDBContext context)
        {
            _context = context;
        }
        public async Task<TierRatingLog> CreateAsync(TierRatingLog log)
        {
            await _context.TierRatingLogs.AddAsync(log);
            await _context.SaveChangesAsync();
            return log;
        }

        public async Task<TierRatingLog?> DeleteAsync(int id)
        {
            var log = await _context.TierRatingLogs.FirstOrDefaultAsync(l => l.Id == id);
            if (log == null)
            {
                return null;
            }
            _context.TierRatingLogs.Remove(log);
            await _context.SaveChangesAsync();
            return log;
        }

        public async Task<int> DeleteRangeAsync(IEnumerable<int> ids)
        {
            var idList = ids.Distinct().ToList();
            if (idList.Count == 0)
            {
                return 0;
            }

            return await _context.TierRatingLogs
                .Where(l => idList.Contains(l.Id))
                .ExecuteDeleteAsync();
        }

        public async Task<int> DeleteAllAsync()
        {
            int deleted = await _context.TierRatingLogs.ExecuteDeleteAsync();
            await _context.SaveChangesAsync();
            return deleted;
        }

        public async Task<List<TierRatingLog>> GetAllAsync()
        {
            var fromDate = DateTime.UtcNow.AddDays(-28);
            return await _context.TierRatingLogs.Where(l => l.ChangedAt >= fromDate).ToListAsync();
        }
    }
}