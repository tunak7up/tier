using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Threading.Tasks;
using be.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;

namespace be.Controllers
{
    [ApiController]
    [Route("api/upload")]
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
    }
}