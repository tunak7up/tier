using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Character;
using be.Dtos.Skill;
using be.Helpers;
using be.Interfaces;
using be.Mappers;
using be.Models;
using be.Repository;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore.Metadata.Internal;
using Microsoft.Extensions.Logging;

namespace be.Controllers
{
    [Route("api/character")]
    [ApiController]
    public class CharacterController : ControllerBase
    {
        private readonly ICharacterRepo _characterRepo;
        private readonly ISkillRepo _skillRepo;

        public CharacterController(ICharacterRepo characterRepo, ISkillRepo skillRepo)
        {
            _characterRepo = characterRepo;
            _skillRepo = skillRepo;
        }
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] CharacterQueryObject query)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var characters = await _characterRepo.GetAllAsync(query);
            if (query.TierRating == true)
            {
                return Ok(characters.Select(c => c.ToCharacterTierDtoFromCharacter()).ToList());
            }
            return Ok(characters);
        }
        [HttpGet]
        [Route("{id:int}")]
        public async Task<IActionResult> GetById([FromRoute] int id)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var character = await _characterRepo.GetByIdAsync(id);
            if (character == null)
            {
                return NotFound();
            }
            return Ok(character);
        }

        [HttpGet("slug/{slug}")]
        public async Task<IActionResult> GetBySlug([FromRoute] string slug)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var character = await _characterRepo.GetBySlugAsync(slug);
            if (character == null)
            {
                return NotFound();
            }
            return Ok(character);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromBody] CreateCharacterDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var character = dto.ToCharacterFromCreateDto();
            await _characterRepo.CreateAsync(character);
            return Ok(character);
        }
        [HttpPatch]
        [Route("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update([FromRoute] int id, UpdateCharacterDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var character = await _characterRepo.UpdateAsync(id, dto);
            if (character is null)
            {
                return NotFound("Character Not Found");
            }
            return Ok(character.ToDtoFromCharacter());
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

            await _skillRepo.DeleteByCharacterIdAsync(id);
            var character = await _characterRepo.DeleteAsync(id);
            if (character is null)
            {
                return NotFound();
            }
            return Ok("Character deleted");
        }
    }
}