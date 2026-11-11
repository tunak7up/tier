using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Data;
using be.Dtos.Team;
using be.Interfaces;
using be.Mappers;
using be.Models;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.EntityFrameworkCore;

namespace be.Repository
{
    public class TeamRepo : ITeamRepo
    {
        private readonly ApplicationDBContext _context;

        public TeamRepo(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<Team?> GetByIdAsync(int teamId)
        {
            return await _context.Teams
                .Include(t => t.TeamMembers)
                .ThenInclude(tm => tm.Character)
                .Include(t => t.TeamCounters)
                .ThenInclude(tc => tc.Character)
                .FirstOrDefaultAsync(t => t.Id == teamId);
        }

        public async Task<Team> AddCharacterAsync(Team team, List<TeamMemberSlotDto> memberSlots, List<int>? counterIds)
        {
            var characterIds = memberSlots
                .Where(slot => slot.CharacterId.HasValue)
                .Select(slot => slot.CharacterId!.Value)
                .ToList();
            var characters = await _context.Characters
                .Where(character => characterIds.Contains(character.Id))
                .ToDictionaryAsync(character => character.Id);

            team.TeamMembers = memberSlots
                .Where(slot => slot.CharacterId.HasValue)
                .Select(slot => new TeamMember
                {
                    CharacterId = slot.CharacterId!.Value,
                    Slot = slot.Slot,
                    Character = characters[slot.CharacterId.Value]
                })
                .ToList();

            if (counterIds != null)
            {
                var counterCharacters = await _context.Characters
                    .Where(character => counterIds.Contains(character.Id))
                    .ToDictionaryAsync(character => character.Id);
                team.TeamCounters = counterIds
                .Select(characterId => new TeamCounter
                {
                    CharacterId = characterId,
                    Character = counterCharacters[characterId]
                })
               .ToList();
            }
            return team;
        }

        public async Task<Team> CreateAsync(Team team)
        {
            await _context.Teams.AddAsync(team);
            await _context.SaveChangesAsync();
            return team;
        }

        public async Task<Team?> DeleteAsync(int TeamId)
        {
            var team = await _context.Teams.FirstOrDefaultAsync(t => t.Id == TeamId);
            if (team == null)
            {
                return null;
            }
            _context.Teams.Remove(team);
            await _context.SaveChangesAsync();
            return team;
        }

        public async Task<List<Team>> GetAllAsync(string? creatorUserId, bool isAdmin)
        {
            var query = _context.Teams.AsQueryable();
            if (!isAdmin)
            {
                query = query.Where(team =>
                    team.Display ||
                    (creatorUserId != null && team.CreatorUserId == creatorUserId));
            }

            return await query
                .Include(team => team.TeamMembers)
                .ThenInclude(member => member.Character)
                .Include(team => team.TeamCounters)
                .ThenInclude(counter => counter.Character)
                .ToListAsync();
        }

        public async Task<Team?> UpdateAsync(int TeamId, UpdateTeamDto dto)
        {
            var team = await _context.Teams
                .Include(t => t.TeamMembers)
                .Include(t => t.TeamCounters)
                .FirstOrDefaultAsync(t => t.Id == TeamId);
            if (team == null)
            {
                return null;
            }
            await using var transaction = await _context.Database.BeginTransactionAsync();
            if (dto.Name != null)
            {
                team.Name = dto.Name;
            }
            if (dto.Mode != null)
            {
                team.Mode = dto.Mode.Value;
            }
            if (dto.TeamType != null)
            {
                team.TeamType = dto.TeamType.Value;
            }
            if (dto.Tips != null)
            {
                team.Tips = dto.Tips;
            }
            if (dto.Display.HasValue)
            {
                team.Display = dto.Display.Value;
            }
            team.UpdatedAt = DateTime.UtcNow;

            var requestedSlots = dto.MemberSlots
                ?? dto.MemberIds?.Select((characterId, index) => new TeamMemberSlotDto
                {
                    CharacterId = characterId,
                    Slot = index + 1
                }).ToList();
            if (requestedSlots != null)
            {
                var requestedByCharacter = requestedSlots
                    .Where(slot => slot.CharacterId.HasValue)
                    .ToDictionary(slot => slot.CharacterId!.Value);
                var existingByCharacter = team.TeamMembers.ToDictionary(member => member.CharacterId);

                var existingMembers = team.TeamMembers.OrderBy(member => member.Slot).ToList();
                for (var index = 0; index < existingMembers.Count; index++)
                {
                    existingMembers[index].Slot = index + 100;
                }
                await _context.SaveChangesAsync();

                foreach (var member in team.TeamMembers.ToList())
                {
                    if (requestedByCharacter.TryGetValue(member.CharacterId, out var slot))
                    {
                        member.Slot = slot.Slot;
                    }
                    else
                    {
                        team.TeamMembers.Remove(member);
                    }
                }

                var newCharacterIds = requestedByCharacter.Keys
                    .Where(characterId => !existingByCharacter.ContainsKey(characterId))
                    .ToList();
                var newCharacters = await _context.Characters
                    .Where(character => newCharacterIds.Contains(character.Id))
                    .ToDictionaryAsync(character => character.Id);
                foreach (var slot in requestedByCharacter.Values.Where(slot => !existingByCharacter.ContainsKey(slot.CharacterId!.Value)))
                {
                    var characterId = slot.CharacterId!.Value;
                    team.TeamMembers.Add(new TeamMember
                    {
                        CharacterId = characterId,
                        Slot = slot.Slot,
                        Character = newCharacters[characterId]
                    });
                }
            }
            if (dto.CounterIds != null)
            {
                var counterCharacters = await _context.Characters
                    .Where(character => dto.CounterIds.Contains(character.Id))
                    .ToDictionaryAsync(character => character.Id);
                var requestedCounterIds = dto.CounterIds.ToHashSet();
                var existingCounters = team.TeamCounters.ToDictionary(counter => counter.CharacterId);
                foreach (var counter in team.TeamCounters.ToList())
                {
                    if (!requestedCounterIds.Contains(counter.CharacterId))
                    {
                        team.TeamCounters.Remove(counter);
                    }
                }
                foreach (var characterId in dto.CounterIds)
                {
                    if (!existingCounters.ContainsKey(characterId))
                    {
                        team.TeamCounters.Add(new TeamCounter
                        {
                            CharacterId = characterId,
                            Character = counterCharacters[characterId]
                        });
                    }
                }
            }

            await _context.SaveChangesAsync();
            await transaction.CommitAsync();
            return await GetByIdAsync(TeamId);
        }
    }
}