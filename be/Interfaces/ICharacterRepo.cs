using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Character;
using be.Models;

namespace be.Interfaces
{
    public interface ICharacterRepo
    {
        Task<Character> CreateAsync(Character newCharacter);
        Task<List<Character>> GetAllAsync();
        Task<Character?> GetByIdAsync(int CharacterId);

    }
}