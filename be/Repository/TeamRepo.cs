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
    public class TeamRepo : ITeamRepo
    {
        private readonly ApplicationDBContext _context;

        public TeamRepo(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<Team> AddCharacterAsync(Team team, List<int> MemberIds, List<int> CounterIds)
        {
            foreach (int id in MemberIds)
            {
                var character = await _context.Characters.FirstOrDefaultAsync(c => c.Id == id);
                team.TeamMembers.Add(new TeamMember
                {
                    Character = character
                });
            }
            foreach (int id in CounterIds)
            {
                var character = await _context.Characters.FirstOrDefaultAsync(c => c.Id == id);
                team.TeamCounters.Add(new TeamCounter
                {
                    Character = character
                });
            }
            return team;
        }

        public async Task<Team> CreateAsync(Team team)
        {
            await _context.Teams.AddAsync(team);
            await _context.SaveChangesAsync();
            return team;
        }

        public async Task<List<Team>> GetAllAsync()
        {
            return await _context.Teams.Include(t => t.TeamMembers).ThenInclude(tm => tm.Character).Include(t => t.TeamCounters).ThenInclude(tm => tm.Character).ToListAsync();
        }
    }
}