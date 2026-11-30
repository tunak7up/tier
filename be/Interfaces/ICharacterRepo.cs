using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Character;
using be.Dtos.Skill;
using be.Helpers;
using be.Models;

namespace be.Interfaces
{
    public interface ICharacterRepo
    {
        Task<Character> CreateAsync(Character newCharacter);
        Task<List<Character>> GetAllAsync(CharacterQueryObject query);
        Task<bool> ExistsAsync(int CharacterId);
        Task<Character?> GetByIdAsync(int CharacterId);
        Task<Character?> GetBySlugAsync(string slug);
        Task<List<int>> CheckIds(List<int> CharacterIds);
        Task<Character?> UpdateAsync(int CharacterId, UpdateCharacterDto dto);
        Task<Character?> DeleteAsync(int CharacterId);

    }
}