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
using Microsoft.AspNetCore.RateLimiting;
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
            var userId = User.GetCurrentUserId();
            var isAdmin = User.IsInRole("Admin");
            var Teams = await _teamRepo.GetAllAsync(userId, isAdmin);
            var teamDtos = Teams
                .Select(team => team.ToDtoFromTeam(
                    isAdmin || (userId != null && team.CreatorUserId == userId)))
                .ToList();
            return Ok(teamDtos);
        }
        [HttpPost]
        [Authorize(Roles = "Admin,User")]
        [EnableRateLimiting("post-limit")]
        public async Task<IActionResult> Create([FromBody] CreateTeamDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            if (dto.MemberSlots != null && dto.MemberIds.Count > 0)
            {
                return BadRequest("Provide MemberSlots or MemberIds, not both");
            }
            var memberSlots = dto.MemberSlots
                ?? dto.MemberIds.Select((characterId, index) => new TeamMemberSlotDto
                {
                    CharacterId = characterId,
                    Slot = index + 1
                }).ToList();
            var memberSlotError = ValidateMemberSlots(memberSlots, dto.Mode, requireMember: true);
            if (memberSlotError != null)
            {
                return BadRequest(memberSlotError);
            }
            if (dto.CounterIds.Count != dto.CounterIds.Distinct().Count())
            {
                return BadRequest("Character ids must not be duplicated");
            }
            var memberIds = memberSlots
                .Where(slot => slot.CharacterId.HasValue)
                .Select(slot => slot.CharacterId!.Value)
                .ToList();
            var checkMemberIds = await _characterRepo.CheckIds(memberIds);
            if (checkMemberIds.Count != 0)
            {
                return NotFound($"In MemberSlots, characters with Id: {string.Join(", ", checkMemberIds)} not found");
            }
            var checkCounterIds = await _characterRepo.CheckIds(dto.CounterIds);
            if (checkCounterIds.Count != 0)
            {
                return NotFound($"In CounterIds List, Characters with Id: {string.Join(", ", checkCounterIds)} not found");
            }
            var team = dto.ToTeamFromCreateDto(User.GetCurrentUsername());
            team.CreatorUserId = User.GetCurrentUserId();
            var isAdmin = User.IsInRole("Admin");
            if (!isAdmin && string.IsNullOrWhiteSpace(team.CreatorUserId))
            {
                return Unauthorized();
            }
            team.Display = isAdmin;
            team = await _teamRepo.AddCharacterAsync(team, memberSlots, dto.CounterIds);
            await _teamRepo.CreateAsync(team);
            return Ok(team.ToDtoFromTeam(canManage: true));
        }

        [HttpPatch]
        [Route("{id:int}")]
        [Authorize(Roles = "Admin,User")]
        public async Task<IActionResult> Update([FromRoute] int id, [FromBody] UpdateTeamDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            if (dto.MemberSlots != null && dto.MemberIds != null)
            {
                return BadRequest("Provide MemberSlots or MemberIds, not both");
            }
            if (dto.CounterIds != null)
            {
                if (dto.CounterIds.Count != dto.CounterIds.Distinct().Count())
                {
                    return BadRequest("Ids must not be duplicated");
                }
            }

            var currentTeam = await _teamRepo.GetByIdAsync(id);
            if (currentTeam == null)
            {
                return NotFound("Team not found");
            }
            var isAdmin = User.IsInRole("Admin");
            if (!isAdmin && currentTeam.CreatorUserId != User.GetCurrentUserId())
            {
                return Forbid();
            }
            if (!isAdmin && dto.Display.HasValue)
            {
                return Forbid();
            }
            var targetMode = dto.Mode ?? currentTeam.Mode;
            var memberSlots = dto.MemberSlots
                ?? dto.MemberIds?.Select((characterId, index) => new TeamMemberSlotDto
                {
                    CharacterId = characterId,
                    Slot = index + 1
                }).ToList();
            var slotsToValidate = memberSlots
                ?? currentTeam.TeamMembers.Select(member => new TeamMemberSlotDto
                {
                    CharacterId = member.CharacterId,
                    Slot = member.Slot
                }).ToList();
            var memberSlotError = ValidateMemberSlots(slotsToValidate, targetMode, requireMember: false);
            if (memberSlotError != null)
            {
                return BadRequest(memberSlotError);
            }
            var memberIds = memberSlots?
                .Where(slot => slot.CharacterId.HasValue)
                .Select(slot => slot.CharacterId!.Value)
                .ToList() ?? [];
            var checkMemberIds = await _characterRepo.CheckIds(memberIds);
            if (checkMemberIds.Count != 0)
            {
                return NotFound($"In MemberSlots, characters with Id: {string.Join(", ", checkMemberIds)} not found");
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
            return Ok(team.ToDtoFromTeam(canManage: true));
        }
        [HttpDelete]
        [Route("{id:int}")]
        [Authorize(Roles = "Admin,User")]
        public async Task<IActionResult> Delete([FromRoute] int id)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var currentTeam = await _teamRepo.GetByIdAsync(id);
            if (currentTeam == null)
            {
                return NotFound($"Team {id} Not Found");
            }
            if (!User.IsInRole("Admin") &&
                currentTeam.CreatorUserId != User.GetCurrentUserId())
            {
                return Forbid();
            }

            var team = await _teamRepo.DeleteAsync(id);
            if (team == null)
            {
                return NotFound($"Team {id} Not Found");
            }
            return Ok($"Team {id} removed");
        }

        private static string? ValidateMemberSlots(
            List<TeamMemberSlotDto> memberSlots,
            be.Models.Mode mode,
            bool requireMember)
        {
            var maxSlots = mode == be.Models.Mode.Guild_War ? 3 : 4;
            if (memberSlots.Any(slot => slot.Slot < 1 || slot.Slot > maxSlots))
            {
                return $"Member slot must be between 1 and {maxSlots} for this mode";
            }
            if (memberSlots.Select(slot => slot.Slot).Distinct().Count() != memberSlots.Count)
            {
                return "Member slots must not be duplicated";
            }
            var characterIds = memberSlots
                .Where(slot => slot.CharacterId.HasValue)
                .Select(slot => slot.CharacterId!.Value)
                .ToList();
            if (characterIds.Count != characterIds.Distinct().Count())
            {
                return "Character ids must not be duplicated";
            }
            if (requireMember && characterIds.Count == 0)
            {
                return "At least one team member is required";
            }
            return null;
        }
    }
}