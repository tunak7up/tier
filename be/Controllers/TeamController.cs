// using System;
// using System.Collections.Generic;
// using System.Diagnostics;
// using System.Linq;
// using System.Threading.Tasks;
// using be.Dtos.Team;
// using be.Interfaces;
// using be.Mappers;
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
//         public TeamController(ITeamRepo teamRepo)
//         {
//             _teamRepo = teamRepo;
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
//         public async Task<IActionResult> Create()
//         {
//             if (!ModelState.IsValid)
//             {
//                 return BadRequest(ModelState);
//             }
//         }
//     }
// }