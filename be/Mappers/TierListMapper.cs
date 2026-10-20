using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.TierList;
using be.Models;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace be.Mappers
{
    public static class TierListMapper
    {
        public static TierList ToTierListFromCreateDto(this CreateTierListDto dto)
        {
            return new TierList
            {
                Name = dto.Name,
                Description = dto.Description
            };
        }
        public static TierListDto ToDtoFromTierList(this TierList tierList)
        {
            return new TierListDto
            {
                Id = tierList.Id,
                Name = tierList.Name,
                Description = tierList.Description
            };
        }
    }
}