using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Diagnostics;
using System.Linq;
using System.Threading.Tasks;
using be.Dtos.Account;
using be.Extensions;
using be.Interfaces;
using be.Models;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Google;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Internal;
using Microsoft.Extensions.Logging;
using System.Security.Claims;

namespace be.Controllers
{
    [Route("api/account")]
    [ApiController]
    public class AccountControllers : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly ITokenService _tokenService;
        private readonly SignInManager<ApplicationUser> _signinManager;
        private readonly IConfiguration _configuration;
        private readonly IWebHostEnvironment _environment;
        private readonly ILogger<AccountControllers> _logger;
        public AccountControllers(
            UserManager<ApplicationUser> userManager,
            ITokenService tokenService,
            SignInManager<ApplicationUser> signinManager,
            IConfiguration configuration,
            IWebHostEnvironment environment,
            ILogger<AccountControllers> logger)
        {
            _userManager = userManager;
            _tokenService = tokenService;
            _signinManager = signinManager;
            _configuration = configuration;
            _environment = environment;
            _logger = logger;
        }

        [AllowAnonymous]
        [HttpGet("google-login")]
        public IActionResult GoogleLogin()
        {
            return Challenge(
                new AuthenticationProperties { RedirectUri = "/api/account/google-callback" },
                GoogleDefaults.AuthenticationScheme);
        }

        [AllowAnonymous]
        [HttpGet("google-callback")]
        public async Task<IActionResult> GoogleCallback()
        {
            var externalResult = await HttpContext.AuthenticateAsync("External");
            await HttpContext.SignOutAsync("External");

            if (!externalResult.Succeeded || externalResult.Principal is null)
            {
                return RedirectToLogin("google_login_failed");
            }

            var email = externalResult.Principal.FindFirstValue(ClaimTypes.Email);
            var emailVerified = externalResult.Principal.FindFirstValue("email_verified");
            if (string.IsNullOrWhiteSpace(email))
            {
                return RedirectToLogin("google_login_failed");
            }
            if (!bool.TryParse(emailVerified, out var isEmailVerified) || !isEmailVerified)
            {
                return RedirectToLogin("google_email_not_verified");
            }

            var user = await _userManager.FindByEmailAsync(email);
            if (user is null)
            {
                user = new ApplicationUser
                {
                    UserName = email,
                    Email = email,
                    EmailConfirmed = true
                };
                var createResult = await _userManager.CreateAsync(user);
                if (!createResult.Succeeded)
                {
                    _logger.LogWarning(
                        "Could not create Google user for {Email}: {Errors}",
                        email,
                        string.Join(", ", createResult.Errors.Select(error => error.Description)));
                    return RedirectToLogin("google_login_failed");
                }

                var addRoleResult = await _userManager.AddToRoleAsync(user, "User");
                if (!addRoleResult.Succeeded)
                {
                    _logger.LogError(
                        "Could not assign User role to Google user {Email}: {Errors}",
                        email,
                        string.Join(", ", addRoleResult.Errors.Select(error => error.Description)));
                    var deleteResult = await _userManager.DeleteAsync(user);
                    if (!deleteResult.Succeeded)
                    {
                        _logger.LogError(
                            "Could not remove Google user {Email} after role assignment failed: {Errors}",
                            email,
                            string.Join(", ", deleteResult.Errors.Select(error => error.Description)));
                    }
                    return RedirectToLogin("google_login_failed");
                }
            }
            else
            {
                if (!user.EmailConfirmed)
                {
                    user.EmailConfirmed = true;
                    var updateResult = await _userManager.UpdateAsync(user);
                    if (!updateResult.Succeeded)
                    {
                        _logger.LogError(
                            "Could not confirm Google user's email {Email}: {Errors}",
                            email,
                            string.Join(", ", updateResult.Errors.Select(error => error.Description)));
                        return RedirectToLogin("google_login_failed");
                    }
                }

                if (!await _userManager.IsInRoleAsync(user, "Admin") &&
                    !await _userManager.IsInRoleAsync(user, "User"))
                {
                    var addRoleResult = await _userManager.AddToRoleAsync(user, "User");
                    if (!addRoleResult.Succeeded)
                    {
                        _logger.LogError(
                            "Could not assign User role to Google user {Email}: {Errors}",
                            email,
                            string.Join(", ", addRoleResult.Errors.Select(error => error.Description)));
                        return RedirectToLogin("google_login_failed");
                    }
                }
            }

            var roles = await _userManager.GetRolesAsync(user);
            var token = _tokenService.CreateToken(user, roles);
            return Redirect($"{FrontendBaseUrl()}/login#token={Uri.EscapeDataString(token)}");
        }

        private string FrontendBaseUrl()
        {
            var configuredUrl = _configuration["Frontend:BaseUrl"];
            if (!string.IsNullOrWhiteSpace(configuredUrl) &&
                Uri.TryCreate(configuredUrl, UriKind.Absolute, out var uri) &&
                (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps))
            {
                return configuredUrl.TrimEnd('/');
            }

            return _environment.IsDevelopment()
                ? "http://localhost:5173"
                : "https://arkrecodetier.id.vn";
        }

        private IActionResult RedirectToLogin(string error)
        {
            return Redirect($"{FrontendBaseUrl()}/login?googleError={Uri.EscapeDataString(error)}");
        }

        [HttpPost]
        [Route("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto dto)
        {
            try
            {
                if (!ModelState.IsValid)
                {
                    return BadRequest(ModelState);
                }
                var appUser = new ApplicationUser
                {
                    UserName = dto.Username,
                    Email = dto.Email
                };
                if (dto.Password == null)
                {
                    return BadRequest("Password must not be null");
                }
                var createdUser = await _userManager.CreateAsync(appUser, dto.Password);
                if (createdUser.Succeeded)
                {
                    var roleResult = await _userManager.AddToRoleAsync(appUser, "User");
                    if (roleResult.Succeeded)
                    {
                        if (appUser.UserName == null || appUser.Email == null)
                        {
                            return NotFound();
                        }
                        var roles = await _userManager.GetRolesAsync(appUser);

                        return Ok(
                            new NewUserDto
                            {
                                UserName = appUser.UserName,
                                Email = appUser.Email,
                                Token = _tokenService.CreateToken(appUser, roles)
                            }
                        );
                    }
                    else
                    {
                        return StatusCode(500, roleResult.Errors);
                    }
                }
                else
                {
                    return StatusCode(500, createdUser.Errors);
                }
            }
            catch (Exception e)
            {
                return StatusCode(500, e);
            }
        }
        [HttpPost]
        [Route("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var user = await _userManager.Users.FirstOrDefaultAsync(x => x.UserName == dto.UserName.ToLower());
            if (user == null)
            {
                return Unauthorized("username or password wrong");
            }
            var result = await _signinManager.CheckPasswordSignInAsync(user, dto.Password, false);
            if (!result.Succeeded)
            {
                return Unauthorized("username or password wrong");
            }
            if (user.UserName == null || user.Email == null)
            {
                return NotFound();
            }
            var roles = await _userManager.GetRolesAsync(user);

            return Ok(
                new NewUserDto
                {
                    UserName = user.UserName,
                    Email = user.Email,
                    Token = _tokenService.CreateToken(user, roles)
                }
            );
        }
        [HttpPatch]
        [Route("changepassword")]
        [Authorize]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }
            var username = User.GetCurrentUsername();
            if (string.IsNullOrEmpty(username))
            {
                return Unauthorized();
            }
            var appUser = await _userManager.FindByNameAsync(username);
            if (appUser is null)
            {
                return Unauthorized();
            }
            var result = await _userManager.ChangePasswordAsync(appUser, dto.OldPassword, dto.NewPassword);
            if (!result.Succeeded)
            {
                return BadRequest(result.Errors.Select(e => e.Description));
            }
            return Ok();
        }
    }
}