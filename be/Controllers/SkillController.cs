using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Skill;
using be.Helpers;
using be.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace be.Controllers
{
    [Route("api/skill")]
    [ApiController]
    public class SkillController : ControllerBase
    {
        private readonly ICharacterRepo _characterRepo;
        private readonly ISkillRepo _skillRepo;
        public SkillController(ICharacterRepo characterRepo, ISkillRepo skillRepo)
        {
            _characterRepo = characterRepo;
            _skillRepo = skillRepo;
        }
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] SkillQueryObject query)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var Skills = await _skillRepo.GetAllAsync(query);
            return Ok(Skills);
        }
        [HttpPost]
        [Route("{CharacterId:int}")]
        public async Task<IActionResult> AddSkillToCharacter([FromRoute] int CharacterId, [FromBody] CreateSkillDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var character = await _characterRepo.GetByIdAsync(CharacterId);
            if (character == null)
            {
                return NotFound("Character Not Found");
            }
            var skill = await _skillRepo.AddSkillAsync(CharacterId, dto);
            return Ok(skill);
        }
    }
}