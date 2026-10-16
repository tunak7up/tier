using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Character;
using be.Interfaces;
using be.Mappers;
using be.Repository;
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

        public CharacterController(ICharacterRepo characterRepo)
        {
            _characterRepo = characterRepo;
        }
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var characters = await _characterRepo.GetAllAsync();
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
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateCharacterDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var character = dto.ToCharacter();
            await _characterRepo.CreateAsync(character);
            return Ok(character);
        }
    }
}