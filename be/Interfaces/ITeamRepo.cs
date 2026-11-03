using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Models;

namespace be.Interfaces
{
    public interface ITeamRepo
    {
        Task<List<Team>> GetAllAsync();
        Task<Team> AddCharacterAsync(Team team, List<int> MemberIds, List<int> CounterIds);
        Task<Team> CreateAsync(Team team);
    }
}