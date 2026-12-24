using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.TierRating;
using be.Helpers;
using be.Interfaces;
using be.Mappers;
using be.Models;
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
        private readonly ITierRatingLogRepo _tierRatingLogRepo;

        public TierRatingController(ITierRatingRepo tierRatingRepo, ICharacterRepo characterRepo, ITierListRepo tierListRepo, ITierRatingLogRepo tierRatingLogRepo)
        {
            _tierRatingRepo = tierRatingRepo;
            _characterRepo = characterRepo;
            _tierListRepo = tierListRepo;
            _tierRatingLogRepo = tierRatingLogRepo;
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
        [HttpGet]
        [Route("logs")]
        public async Task<IActionResult> GetAllLogs()
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var tierRatingLogs = await _tierRatingLogRepo.GetAllAsync();
            var logDtos = tierRatingLogs.Select(l => l.ToDtoFromLog()).ToList();
            return Ok(logDtos);
        }
        [HttpPut]
        [Authorize(Roles = "Admin")]
        [Route("logs/{id:int}")]
        public async Task<IActionResult> UpdateLog([FromRoute] int id, [FromBody] UpdateTierRatingLogDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            if (dto.NewTier is null
                || !Enum.IsDefined(dto.NewTier.Value)
                || !HasValidCategory(dto.CategoryPve, dto.CategoryPvp)
                || !HasValidPreviousRating(dto.OldTier, dto.OldCategoryPve, dto.OldCategoryPvp))
            {
                return BadRequest("Provide a valid new tier and category, and valid previous rating values.");
            }

            var log = await _tierRatingLogRepo.UpdateAsync(id, dto);
            if (log == null)
            {
                return NotFound("Change log not found");
            }
            return Ok(log.ToDtoFromLog());
        }
        [HttpDelete]
        [Authorize(Roles = "Admin")]
        [Route("logs/{id:int}")]
        public async Task<IActionResult> DeleteLog([FromRoute] int id)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var log = await _tierRatingLogRepo.DeleteAsync(id);
            if (log == null)
            {
                return NotFound("Change log not found");
            }
            return Ok("Change log deleted");
        }
        [HttpDelete]
        [Authorize(Roles = "Admin")]
        [Route("logs")]
        public async Task<IActionResult> DeleteLogs([FromBody] List<int> ids)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            if (ids.Count == 0 || ids.Any(id => id <= 0))
            {
                return BadRequest("Provide a non-empty list of valid change log IDs.");
            }
            var deletedCount = await _tierRatingLogRepo.DeleteRangeAsync(ids);
            if (deletedCount == 0)
            {
                return NotFound("Change logs not found");
            }
            return Ok(new { deletedCount, message = $"Deleted {deletedCount} change log(s)." });
        }
        [HttpPost]
        [Authorize(Roles = "Admin")]
        [Route("/api/tierlist/{tierlistid:int}/character/{characterId:int}")]
        public async Task<IActionResult> Create([FromRoute] int tierlistid, [FromRoute] int characterId, CreateTierRatingDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            if (!Enum.IsDefined(dto.Tier)
                || !HasValidCategory(dto.CategoryPve, dto.CategoryPVP)
                || !HasValidPreviousRating(dto.OldTier, dto.OldCategoryPve, dto.OldCategoryPvp))
            {
                return BadRequest("Provide a valid tier and exactly one valid category for both the new rating and any previous rating.");
            }
            if (!await _characterRepo.ExistsAsync(characterId))
            {
                return NotFound("Character Not Found");
            }
            if (!await _tierListRepo.ExistsAsync(tierlistid))
            {
                return NotFound("Tier List Not Found");
            }
            var tierRating = dto.ToTierRatingFromCreateDto();
            tierRating.CharacterId = characterId;
            tierRating.TierListId = tierlistid;
            await _tierRatingRepo.CreateAsync(
                tierRating,
                dto.Reason ?? "",
                dto.OldTier,
                dto.OldCategoryPve,
                dto.OldCategoryPvp);
            return Ok(tierRating.ToDtoFromTierRating());
        }
        [HttpPatch]
        [Route("/api/tierlist/{tierlistid:int}/character/{characterId:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update([FromRoute] int characterId, [FromRoute] int tierlistid, [FromQuery] UpdateTierRatingQueryObject query, UpdateTierRatingDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            if (!HasValidCategory(query.CategoryPve, query.CategoryPvp))
            {
                return BadRequest("Provide exactly one valid category.");
            }
            if (dto.Tier is null || !Enum.IsDefined(dto.Tier.Value))
            {
                return BadRequest("Provide a valid tier.");
            }
            if (!await _characterRepo.ExistsAsync(characterId))
            {
                return NotFound("Character Not Found");
            }
            if (!await _tierListRepo.ExistsAsync(tierlistid))
            {
                return NotFound("Tier List Not Found");
            }
            var tierRating = await _tierRatingRepo.UpdateAsync(characterId, tierlistid, query, dto);
            if (tierRating == null)
            {
                return NotFound();
            }
            return Ok(tierRating.ToDtoFromTierRating());
        }

        private static bool HasValidCategory(CategoryPVE? categoryPve, CategoryPVP? categoryPvp)
        {
            return categoryPve.HasValue != categoryPvp.HasValue
                && (!categoryPve.HasValue || Enum.IsDefined(categoryPve.Value))
                && (!categoryPvp.HasValue || Enum.IsDefined(categoryPvp.Value));
        }

        private static bool HasValidPreviousRating(Tier? tier, CategoryPVE? categoryPve, CategoryPVP? categoryPvp)
        {
            var hasPreviousRating = tier.HasValue || categoryPve.HasValue || categoryPvp.HasValue;
            return !hasPreviousRating
                || (tier.HasValue
                    && Enum.IsDefined(tier.Value)
                    && HasValidCategory(categoryPve, categoryPvp));
        }

        [HttpDelete]
        [Authorize(Roles = "Admin")]
        [Route("/api/tierlist/{tierlistid:int}/character/{characterId:int}")]
        public async Task<IActionResult> Delete([FromRoute] int characterId, [FromRoute] int tierlistid, [FromQuery] DeleteTierRatingQueryObject query)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            if (!HasValidCategory(query.CategoryPve, query.CategoryPvp))
            {
                return BadRequest("Provide exactly one valid category.");
            }
            var deletedCount = await _tierRatingRepo.DeleteAsync(characterId, tierlistid, query);
            if (deletedCount == 0)
            {
                if (!await _characterRepo.ExistsAsync(characterId))
                {
                    return NotFound("Character Not Found");
                }
                if (!await _tierListRepo.ExistsAsync(tierlistid))
                {
                    return NotFound("Tier List Not Found");
                }
                return NotFound();
            }
            return Ok("Tier Rating Deleted");
        }
        // [HttpDelete]
        // [Authorize(Roles = "Admin")]
        // public async Task<IActionResult> DeleteAll()
        // {
        //     if (!ModelState.IsValid)
        //     {
        //         return BadRequest(ModelState);
        //     }
        //     int deletedLogs = await _tierRatingLogRepo.DeleteAllAsync();
        //     int deletedRatings = await _tierRatingRepo.DeleteAllAsync();
        //     return Ok($"Deleted {deletedRatings} ratings and {deletedLogs} Logs");

        // }
    }
}