using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Skill;
using be.Helpers;
using be.Interfaces;
using be.Mappers;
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
        [Route("/api/character/{characterId}/skill")]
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
            if (skill == null)
            {
                return BadRequest("Please add this skill to another slot");
            }
            return Ok(skill);
        }
        [HttpPatch]
        [Route("/api/character/{characterId}/skill/{slot}")]
        public async Task<IActionResult> Update([FromRoute] int CharacterId, [FromRoute] int Slot, [FromBody] UpdateSkillDto dto)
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
            var skill = await _skillRepo.UpdateAsync(CharacterId, Slot, dto);
            if (skill == null)
            {
                return NotFound($"Skill {Slot} of Character {CharacterId} not found");
            }
            return Ok(skill.ToDtoFromSkill());
        }
    }
}