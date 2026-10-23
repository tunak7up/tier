using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using be.Interfaces;

namespace be.Services
{
    public class FileService : IFileService
    {
        private static readonly string[] Allowed = { ".jpg", ".jpeg", ".png", ".webp", ".gif" };
        private const long MaxSize = 5 * 1024 * 1024; // 5MB
        private readonly string _root;

        public FileService(IWebHostEnvironment env)
        {
            _root = Path.Combine(env.ContentRootPath, "wwwroot", "uploads");
        }

        public async Task<string> SaveAsync(IFormFile file, string subFolder = "")
        {
            if (file == null || file.Length == 0)
                throw new ArgumentException("File rỗng");
            if (file.Length > MaxSize)
                throw new ArgumentException("File vượt quá 5MB");

            var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (!Allowed.Contains(ext))
                throw new ArgumentException("Định dạng file không được hỗ trợ");

            var folder = Path.Combine(_root, subFolder);
            Directory.CreateDirectory(folder);

            var fileName = $"{Guid.NewGuid()}{ext}";
            var fullPath = Path.Combine(folder, fileName);

            await using var stream = new FileStream(fullPath, FileMode.Create);
            await file.CopyToAsync(stream);

            var relative = string.IsNullOrEmpty(subFolder)
                ? $"/uploads/{fileName}"
                : $"/uploads/{subFolder}/{fileName}";
            return relative; // lưu chuỗi này vào DB
        }

        public void Delete(string url)
        {
            if (string.IsNullOrWhiteSpace(url))
                throw new ArgumentException("Image URL is required.", nameof(url));

            var normalizedUrl = url.Replace('\\', '/').TrimStart('/');
            if (!normalizedUrl.StartsWith("uploads/", StringComparison.OrdinalIgnoreCase))
                throw new ArgumentException("Image URL must point to an uploaded file.", nameof(url));

            var relativePath = normalizedUrl["uploads/".Length..]
                .Replace('/', Path.DirectorySeparatorChar);
            var rootPath = Path.GetFullPath(_root);
            var fullPath = Path.GetFullPath(Path.Combine(rootPath, relativePath));
            var pathFromRoot = Path.GetRelativePath(rootPath, fullPath);
            if (Path.IsPathRooted(pathFromRoot)
                || pathFromRoot == ".."
                || pathFromRoot.StartsWith($"..{Path.DirectorySeparatorChar}", StringComparison.Ordinal))
                throw new ArgumentException("Image URL points outside the upload directory.", nameof(url));

            if (!File.Exists(fullPath))
                throw new FileNotFoundException("Uploaded image was not found.", fullPath);

            File.Delete(fullPath);
        }
    }
}