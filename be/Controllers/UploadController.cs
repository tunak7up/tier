using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using be.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;

namespace be.Controllers
{
    [ApiController]
    [Route("api/upload")]
    // [Authorize(Roles = "Admin")]
    public class UploadController : ControllerBase
    {
        private readonly IFileService _fileService;
        public UploadController(IFileService fileService)
        {
            _fileService = fileService;
        }

        [HttpPost]
        [RequestSizeLimit(5 * 1024 * 1024)]
        public async Task<IActionResult> Upload(IFormFile file, [FromQuery] string folder = "")
        {
            try
            {
                var relativeUrl = await _fileService.SaveAsync(file, folder);
                var fullUrl = $"{Request.Scheme}://{Request.Host}{relativeUrl}";
                return Ok(new { url = relativeUrl, fullUrl });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete]
        [Authorize(Roles = "Admin")]
        public IActionResult Delete([FromQuery] string? url)
        {
            if (string.IsNullOrWhiteSpace(url))
                return BadRequest(new { message = "Image URL is required." });

            var path = Uri.TryCreate(url, UriKind.Absolute, out var absoluteUrl)
                ? absoluteUrl.AbsolutePath
                : url;
            path = Uri.UnescapeDataString(path.Replace('\\', '/')).TrimStart('/');
            var segments = path.Split('/');
            if (segments.Length != 3
                || !segments[0].Equals("uploads", StringComparison.OrdinalIgnoreCase)
                || (!segments[1].Equals("characterImage", StringComparison.OrdinalIgnoreCase)
                    && !segments[1].Equals("Skill", StringComparison.OrdinalIgnoreCase))
                || string.IsNullOrWhiteSpace(segments[2])
                || segments[2] is "." or ".."
                || segments[2].Contains('/'))
            {
                return BadRequest(new { message = "Only uploaded character and skill images can be deleted." });
            }

            try
            {
                _fileService.Delete($"/{path}");
            }
            catch (FileNotFoundException)
            {
                return NotFound(new { message = "Uploaded image was not found." });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            return NoContent();
        }
    }
}