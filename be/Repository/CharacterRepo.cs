using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Data;
using be.Dtos.Character;
using be.Dtos.Skill;
using be.Helpers;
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

        public async Task<Character?> DeleteAsync(int CharacterId)
        {
            var character = await _context.Characters.FirstOrDefaultAsync(c => c.Id == CharacterId);
            if (character == null)
            {
                return null;
            }
            _context.Characters.Remove(character);
            await _context.SaveChangesAsync();
            return character;
        }

        public async Task<List<Character>> GetAllAsync(CharacterQueryObject query)
        {
            var characters = _context.Characters.Include(c => c.TierRatings).AsQueryable();
            if (query.CharacterId is not null)
            {
                characters = characters.Where(c => c.Id == query.CharacterId);
            }
            return await characters.ToListAsync();
        }

        public async Task<Character?> GetByIdAsync(int id)
        {
            return await _context.Characters.Include(c => c.Skills).Include(c => c.recommendStats).Include(c => c.TierRatings).FirstOrDefaultAsync(c => c.Id == id);
        }

        public async Task<Character?> GetBySlugAsync(string slug)
        {
            var normalizedSlug = slug.Trim().ToLowerInvariant();
            return await _context.Characters
                .Include(c => c.Skills)
                .Include(c => c.recommendStats)
                .Include(c => c.TierRatings)
                .FirstOrDefaultAsync(c =>
                    c.Name.Trim().ToLower().Replace(" ", "_") == normalizedSlug);
        }

        public async Task<int> GetByIds(List<int> CharacterIds)
        {
            foreach (int Id in CharacterIds)
            {
                var character = await _context.Characters.FirstOrDefaultAsync(c => c.Id == Id);
                if (character == null)
                {
                    return Id;
                }
            }
            return -1;
        }

        public async Task<Character?> UpdateAsync(int CharacterId, UpdateCharacterDto dto)
        {
            var character = await _context.Characters.FirstOrDefaultAsync(c => c.Id == CharacterId);
            if (character is null)
            {
                return null;
            }
            if (dto.Name != null)
            {
                character.Name = dto.Name;
            }
            if (dto.Rarity.HasValue)
            {
                character.Rarity = dto.Rarity.Value;
            }
            if (dto.Element.HasValue)
            {
                character.Element = dto.Element.Value;
            }
            if (dto.Class.HasValue)
            {
                character.Class = dto.Class.Value;
            }
            if (dto.ImageUrl != null)
            {
                character.ImageUrl = dto.ImageUrl;
            }
            if (dto.FullImageUrl != null)
            {
                character.FullImageUrl = dto.FullImageUrl;
            }
            if (dto.Usage != null)
            {
                character.Usage = dto.Usage;
            }
            if (dto.RecommendStatsDto != null)
            {
                if (dto.RecommendStatsDto != null)
                {
                    var stats = character.recommendStats;
                    var s = dto.RecommendStatsDto;

                    stats.Attack = s.Attack ?? stats.Attack;
                    stats.Defense = s.Defense ?? stats.Defense;
                    stats.Health = s.Health ?? stats.Health;
                    stats.Speed = s.Speed ?? stats.Speed;
                    stats.CritChance = s.CritChance ?? stats.CritChance;
                    stats.CritDamage = s.CritDamage ?? stats.CritDamage;
                    stats.Effectiveness = s.Effectiveness ?? stats.Effectiveness;
                    stats.EffectResistance = s.EffectResistance ?? stats.EffectResistance;
                }
            }
            await _context.SaveChangesAsync();
            return character;
        }
    }
}