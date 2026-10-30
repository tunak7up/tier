using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Data;
using be.Interfaces;
using be.Models;

namespace be.Repository
{
    public class TeamRepo : ITeamRepo
    {
        private readonly ApplicationDBContext _context;

        public TeamRepo(ApplicationDBContext context)
        {
            _context = context;
        }

        public Task<List<Team>> GetAllAsync()
        {
            throw new NotImplementedException();
        }
    }
}