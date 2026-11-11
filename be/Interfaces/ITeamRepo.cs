using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Team;
using be.Models;

namespace be.Interfaces
{
    public interface ITeamRepo
    {
        Task<List<Team>> GetAllAsync(string? creatorUserId, bool isAdmin);
        Task<Team?> GetByIdAsync(int teamId);
        Task<Team> AddCharacterAsync(Team team, List<TeamMemberSlotDto> memberSlots, List<int>? counterIds);
        Task<Team> CreateAsync(Team team);
        Task<Team?> UpdateAsync(int TeamId, UpdateTeamDto dto);
        Task<Team?> DeleteAsync(int TeamId);
    }
}