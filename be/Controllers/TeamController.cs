// using System;
// using System.Collections.Generic;
// using System.Diagnostics;
// using System.Linq;
// using System.Threading.Tasks;
// using be.Dtos.Team;
// using be.Interfaces;
// using be.Mappers;
// using Microsoft.AspNetCore.Authorization;
// using Microsoft.AspNetCore.Mvc;
// using Microsoft.EntityFrameworkCore.Metadata.Internal;
// using Microsoft.Extensions.Logging;

// namespace be.Controllers
// {
//     [Route("api/team")]
//     [ApiController]
//     public class TeamController : ControllerBase
//     {
//         private readonly ITeamRepo _teamRepo;
//         private readonly ICharacterRepo _characterRepo;
//         public TeamController(ITeamRepo teamRepo, ICharacterRepo characterRepo)
//         {
//             _teamRepo = teamRepo;
//             _characterRepo = characterRepo;
//         }
//         [HttpGet]
//         public async Task<IActionResult> GetAll()
//         {
//             if (!ModelState.IsValid)
//             {
//                 return BadRequest(ModelState);
//             }
//             var Teams = await _teamRepo.GetAllAsync();
//             var teamDtos = Teams.Select(t => t.ToDtoFromTeam()).ToList();
//             return Ok(teamDtos);
//         }
//         [HttpPost]
//         // [Authorize(Roles = "Admin")]
//         public async Task<IActionResult> Create([FromBody] CreateTeamDto dto)
//         {
//             if (!ModelState.IsValid)
//             {
//                 return BadRequest(ModelState);
//             }
//             if (dto.MemberIds.Count != dto.MemberIds.Distinct().Count())
//             {
//                 return BadRequest("Ids must not be duplicated");
//             }
//             int checkMemberIds = await _characterRepo.GetByIds(dto.MemberIds);
//             if (checkMemberIds != -1)
//             {
//                 return NotFound($"In MemberIds List, Character with Id: {checkMemberIds} not found");
//             }
//             int checkCounterIds = await _characterRepo.GetByIds(dto.CounterIds);
//             if (checkCounterIds != -1)
//             {
//                 return NotFound($"In CounterIds List, Character with Id: {checkCounterIds} not found");
//             }
//             var team = dto.ToTeamFromCreateDto();
//             team = await _teamRepo.AddCharacterAsync(team, dto.MemberIds, dto.CounterIds);
//             await _teamRepo.CreateAsync(team);
//             return Ok(team.ToDtoFromTeam());
//         }
//     }
// }