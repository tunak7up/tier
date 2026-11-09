using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Team;
using be.Extensions;
using be.Interfaces;
using be.Mappers;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore.Metadata.Internal;
using Microsoft.Extensions.Logging;

namespace be.Controllers
{
    [Route("api/team")]
    [ApiController]
    public class TeamController : ControllerBase
    {
        private readonly ITeamRepo _teamRepo;
        private readonly ICharacterRepo _characterRepo;
        public TeamController(ITeamRepo teamRepo, ICharacterRepo characterRepo)
        {
            _teamRepo = teamRepo;
            _characterRepo = characterRepo;
        }
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var Teams = await _teamRepo.GetAllAsync();
            var teamDtos = Teams.Select(t => t.ToDtoFromTeam()).ToList();
            return Ok(teamDtos);
        }
        [HttpPost]
        // [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromBody] CreateTeamDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            if (dto.MemberIds.Count != dto.MemberIds.Distinct().Count() || dto.CounterIds.Count != dto.CounterIds.Distinct().Count())
            {
                return BadRequest("Ids must not be duplicated");
            }
            var checkMemberIds = await _characterRepo.CheckIds(dto.MemberIds);
            if (checkMemberIds.Count != 0)
            {
                return NotFound($"In MemberIds List, Characters with Id: {string.Join(", ", checkMemberIds)} not found");
            }
            var checkCounterIds = await _characterRepo.CheckIds(dto.CounterIds);
            if (checkCounterIds.Count != 0)
            {
                return NotFound($"In CounterIds List, Characters with Id: {string.Join(", ", checkCounterIds)} not found");
            }
            var team = dto.ToTeamFromCreateDto(User.GetCurrentUsername());
            team = await _teamRepo.AddCharacterAsync(team, dto.MemberIds, dto.CounterIds);
            await _teamRepo.CreateAsync(team);
            return Ok(team.ToDtoFromTeam());
        }

        [HttpPatch]
        [Route("{id:int}")]
        // [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update([FromRoute] int id, [FromBody] UpdateTeamDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            if (dto.MemberIds != null)
            {
                if (dto.MemberIds.Count != dto.MemberIds.Distinct().Count())
                {
                    return BadRequest("Ids must not be duplicated");
                }
            }
            if (dto.CounterIds != null)
            {
                if (dto.CounterIds.Count != dto.CounterIds.Distinct().Count())
                {
                    return BadRequest("Ids must not be duplicated");
                }
            }

            var checkMemberIds = await _characterRepo.CheckIds(dto.MemberIds ?? []);
            if (checkMemberIds.Count != 0)
            {
                return NotFound($"In MemberIds List, Characters with Id: {string.Join(", ", checkMemberIds)} not found");
            }
            var checkCounterIds = await _characterRepo.CheckIds(dto.CounterIds ?? []);
            if (checkCounterIds.Count != 0)
            {
                return NotFound($"In CounterIds List, Characters with Id: {string.Join(", ", checkCounterIds)} not found");
            }
            var team = await _teamRepo.UpdateAsync(id, dto);
            if (team == null)
            {
                return NotFound("Team not found");
            }
            return Ok(team);
        }
        [HttpDelete]
        [Route("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete([FromRoute] int id)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var team = await _teamRepo.DeleteAsync(id);
            if (team == null)
            {
                return NotFound($"Team {id} Not Found");
            }
            return Ok($"Team {id} removed");
        }
    }
}