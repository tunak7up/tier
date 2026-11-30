using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Principal;
using System.Threading.Tasks;
using be.Data;
using be.Dtos.TierList;
using be.Interfaces;
using be.Mappers;
using be.Models;
using Microsoft.EntityFrameworkCore;

namespace be.Repository
{
    public class TierListRepo : ITierListRepo
    {
        private readonly ApplicationDBContext _context;
        public TierListRepo(ApplicationDBContext context)
        {
            _context = context;
        }
        public async Task<TierList> CreateAsync(TierList tierList)
        {
            await _context.TierLists.AddAsync(tierList);
            await _context.SaveChangesAsync();
            return tierList;
        }

        public async Task<List<TierList>> GetAllAsync()
        {
            return await _context.TierLists.OrderBy(t => t.Id).ToListAsync();
        }

        public async Task<bool> ExistsAsync(int id)
        {
            return await _context.TierLists.AnyAsync(t => t.Id == id);
        }

        public async Task<TierList?> GetByIdAsync(int id)
        {
            return await _context.TierLists.FirstOrDefaultAsync(t => t.Id == id);
        }

        public async Task<TierList?> UpdateAsync(int id, UpdateTierListDto dto)
        {
            var tierlist = await _context.TierLists.FirstOrDefaultAsync(t => t.Id == id);
            if (tierlist == null)
            {
                return null;
            }
            if (dto.Name is not null)
            {
                tierlist.Name = dto.Name;
            }
            if (dto.Description is not null)
            {
                tierlist.Description = dto.Description;
            }
            await _context.SaveChangesAsync();
            return tierlist;
        }
    }
}