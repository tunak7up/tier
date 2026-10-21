using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.TierRating;
using be.Helpers;
using be.Interfaces;
using be.Mappers;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore.Metadata.Internal;

namespace be.Controllers
{
    [Route("api/tierrating")]
    [ApiController]
    public class TierRatingController : ControllerBase
    {
        private readonly ITierRatingRepo _tierRatingRepo;
        private readonly ICharacterRepo _characterRepo;
        private readonly ITierListRepo _tierListRepo;

        public TierRatingController(ITierRatingRepo tierRatingRepo, ICharacterRepo characterRepo, ITierListRepo tierListRepo)
        {
            _tierRatingRepo = tierRatingRepo;
            _characterRepo = characterRepo;
            _tierListRepo = tierListRepo;
        }
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] TierRatingQueryObject query)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var tierRatings = await _tierRatingRepo.GetAllAsync(query);
            var tierRatingDtos = tierRatings.Select(t => t.ToDtoFromTierRating());
            return Ok(tierRatingDtos);
        }
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(CreateTierRatingDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            if (await _characterRepo.GetByIdAsync(dto.CharacterId) == null)
            {
                return NotFound("Character Not Found");
            }
            if (await _tierListRepo.GetByIdAsync(dto.TierListId) == null)
            {
                return NotFound("Tier List Not Found");
            }
            var tierRating = dto.ToTierRatingFromCreateDto();
            await _tierRatingRepo.CreateAsync(tierRating);
            return Ok(tierRating.ToDtoFromTierRating());
        }
        [HttpPatch]
        [Route("character/{characterId:int}/tierlist/{tierlistid:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update([FromRoute] int characterId, [FromRoute] int tierlistid, UpdateTierRatingDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            if (await _characterRepo.GetByIdAsync(characterId) == null)
            {
                return NotFound("Character Not Found");
            }
            if (await _tierListRepo.GetByIdAsync(tierlistid) == null)
            {
                return NotFound("Tier List Not Found");
            }
            var tierRating = await _tierRatingRepo.UpdateAsync(characterId, tierlistid, dto);
            if (tierRating == null)
            {
                return NotFound();
            }
            return Ok(tierRating.ToDtoFromTierRating());
        }
    }
}