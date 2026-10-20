using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.TierRating;
using be.Interfaces;
using be.Mappers;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore.Metadata.Internal;

namespace be.Controllers
{
    [Route("api/tierrating")]
    [ApiController]
    public class TierRatingController : ControllerBase
    {
        private readonly ITierRatingRepo _tierRatingRepo;

        public TierRatingController(ITierRatingRepo tierRatingRepo)
        {
            _tierRatingRepo = tierRatingRepo;
        }
        [HttpPost]
        public async Task<IActionResult> Create(CreateTierRatingDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var tierRating = dto.ToTierRatingFromCreateDto();
            await _tierRatingRepo.CreateAsync(tierRating);
            return Ok(tierRating.ToDtoFromTierRating());
        }
    }
}