using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.TierList;
using be.Interfaces;
using be.Mappers;
using be.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;

namespace be.Controllers
{
    [Route("api/tierlist")]
    [ApiController]
    public class TierListController : ControllerBase
    {
        private readonly ITierListRepo _tierListRepo;

        public TierListController(ITierListRepo tierListRepo)
        {
            _tierListRepo = tierListRepo;
        }
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var tierLists = await _tierListRepo.GetAllAsync();
            var tierListDtos = tierLists.Select(t => t.ToDtoFromTierList());
            return Ok(tierListDtos);
        }
        [HttpGet]
        [Route("{id:int}")]
        public async Task<IActionResult> GetById([FromRoute] int id)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var tierList = await _tierListRepo.GetByIdAsync(id);
            if (tierList == null)
            {
                return NotFound();
            }
            return Ok(tierList.ToDtoFromTierList());
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromBody] CreateTierListDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var tierlist = dto.ToTierListFromCreateDto();
            await _tierListRepo.CreateAsync(tierlist);
            return Ok(tierlist);
        }
        [HttpPatch]
        [Route("{id:int}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update([FromRoute] int id, [FromBody] UpdateTierListDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var tierlist = await _tierListRepo.UpdateAsync(id, dto);
            if (tierlist == null)
            {
                return NotFound();
            }
            return Ok(tierlist.ToDtoFromTierList());
        }
    }
}