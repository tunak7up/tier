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

        public async Task<Team> AddCharacterAsync(Team team, List<int>? MemberIds, List<int>? CounterIds)
        {
            if (MemberIds != null)
            {
                List<TeamMember> NewTeamMembers = await _context.Characters
                .Where(c => MemberIds.Contains(c.Id))
                .Select(c => new TeamMember
                {
                    Character = c

                })
                .ToListAsync();
                team.TeamMembers = NewTeamMembers;
            }

            if (CounterIds != null)
            {
                List<TeamCounter> NewTeamCounters = await _context.Characters
                .Where(c => CounterIds.Contains(c.Id))
                .Select(c => new TeamCounter
                {
                    Character = c
                })
               .ToListAsync();
                team.TeamCounters = NewTeamCounters;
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

        public async Task<List<Team>> GetAllAsync()
        {
            return await _context.Teams.Include(t => t.TeamMembers).ThenInclude(tm => tm.Character).Include(t => t.TeamCounters).ThenInclude(tm => tm.Character).ToListAsync();
        }

        public async Task<Team?> UpdateAsync(int TeamId, UpdateTeamDto dto)
        {
            var team = await _context.Teams.Include(t => t.TeamMembers).Include(t => t.TeamCounters).FirstOrDefaultAsync(t => t.Id == TeamId);
            if (team == null)
            {
                return null;
            }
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
            if (dto.MemberIds != null)
            {
                if (dto.MemberIds.Count == 0)
                {
                    team.TeamMembers.Clear();
                }
                else if (!dto.MemberIds.SequenceEqual(team.TeamMembers.ToIdsFromTeamCharacters()))
                {
                    team.TeamMembers.Clear();
                    foreach (var id in dto.MemberIds)
                    {
                        team.TeamMembers.Add(new TeamMember
                        {
                            CharacterId = id
                        });
                    }
                }
            }
            if (dto.CounterIds != null)
            {
                if (dto.CounterIds.Count == 0)
                {
                    team.TeamCounters.Clear();
                }
                else if (!dto.CounterIds.SequenceEqual(team.TeamCounters.ToIdsFromTeamCounter()))
                {
                    team.TeamCounters.Clear();
                    foreach (var id in dto.CounterIds)
                    {
                        team.TeamCounters.Add(new TeamCounter
                        {
                            CharacterId = id
                        });
                    }
                }
            }

            await _context.SaveChangesAsync();
            return team;
        }
    }
}