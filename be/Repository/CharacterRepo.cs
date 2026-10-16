using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Data;
using be.Dtos.Character;
using be.Interfaces;
using be.Mappers;
using be.Models;
using Microsoft.EntityFrameworkCore;

namespace be.Repository
{
    public class CharacterRepo : ICharacterRepo
    {
        private readonly ApplicationDBContext _context;
        public CharacterRepo(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<Character> CreateAsync(Character newCharacter)
        {
            await _context.AddAsync(newCharacter);
            await _context.SaveChangesAsync();
            return newCharacter;
        }

        public async Task<List<Character>> GetAllAsync()
        {
            return await _context.Characters.ToListAsync();
        }

        public async Task<Character?> GetByIdAsync(int id)
        {
            return await _context.Characters.Include(c => c.Skills).Include(c => c.recommendStats).FirstOrDefaultAsync(c => c.Id == id);
        }
    }
}