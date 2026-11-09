using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Team;
using be.Models;
using Microsoft.AspNetCore.Razor.TagHelpers;

namespace be.Mappers
{
    public static class TeamMapper
    {
        public static TeamDto ToDtoFromTeam(this Team team)
        {
            return new TeamDto
            {
                Id = team.Id,
                Name = team.Name,
                Mode = team.Mode,
                TeamType = team.TeamType,
                Tips = team.Tips,
                CreatedBy = team.CreatedBy,
                UpdatedAt = team.UpdatedAt,
                TeamMemberDtos = team.TeamMembers
                .Select(tm => new TeamMemberDto
                {
                    CharacterId = tm.CharacterId,
                    Name = tm.Character?.Name ?? string.Empty,
                    ImageUrl = tm.Character?.ImageUrl
                }).ToList(),
                TeamCounterDtos = team.TeamCounters
                .Select(tc => new TeamCounterDto
                {
                    CharacterId = tc.CharacterId,
                    Name = tc.Character?.Name ?? string.Empty,
                    ImageUrl = tc.Character?.ImageUrl
                }).ToList()
            };
        }
        public static Team ToTeamFromCreateDto(this CreateTeamDto dto, string? username)
        {
            return new Team
            {
                Name = dto.Name,
                Mode = dto.Mode,
                TeamType = dto.TeamType,
                Tips = dto.Tips,
                CreatedBy = username
            };
        }
        public static List<int> ToIdsFromTeamCharacters(this List<TeamMember> tm)
        {
            return tm.Select(tm => tm.CharacterId).ToList();
        }
        public static List<int> ToIdsFromTeamCounter(this List<TeamCounter> tc)
        {
            return tc.Select(tc => tc.CharacterId).ToList();
        }
    }
}